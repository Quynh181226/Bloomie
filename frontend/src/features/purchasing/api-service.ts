import type { Api } from '../../lib/api.ts';
import { isoDate } from '../products/rules.ts';
import type { Industry } from '../products/types.ts';
import type { Decision, OrderStatus, PurchasingService, RejectReason } from './types.ts';

type ServerData = {
  suppliers: {
    id: string;
    name: string;
    contact: string | null;
    phone: string | null;
    industry: string | null;
    address: string | null;
    active: boolean;
  }[];
  orders: {
    id: string;
    code: string;
    branchId: string;
    supplierId: string;
    status: string;
    orderedOn: string;
    expectedOn: string | null;
    note: string | null;
    cancelReason: string | null;
    reorderOf: string | null;
    lines: { variantId: string; ordered: number; received: number; unitPrice: number | null }[];
  }[];
  receipts: {
    id: string;
    code: string;
    branchId: string;
    orderId: string | null;
    supplierId: string;
    status: string;
    noOrderReason: string | null;
    receivedBy: string;
    deliverer: string | null;
    receivedAt: string;
    lines: {
      id: string;
      variantId: string;
      lotNo: string | null;
      expiry: string | null;
      delivered: number;
      rejected: number;
      rejectReason: RejectReason | null;
      decision: string | null;
      unitCost: number | null;
      priceDiffers: boolean | null;
    }[];
  }[];
};

/** Mua hàng với commerce-service (T045, T100, T101). Tên người nhận nằm ở identity-service. */
export function createPurchasingService(api: Api): PurchasingService {
  const send = <T = void>(method: string, path: string, body?: object) => api.call<T>(method, `commerce/v1/${path}`, { body });

  /** Không lấy được tên thì vẫn cho xem đơn và phiếu, ô người nhận để trống. */
  async function names(placeIds: string[]) {
    const lists = await Promise.all(
      placeIds.map((id) => api.call<{ userId: string; name: string }[]>('GET', `identity/v1/branches/${id}/people`).catch(() => [])),
    );
    return new Map(lists.flat().map((p) => [p.userId, p.name]));
  }

  return {
    async load(placeIds) {
      const [data, nameOf] = await Promise.all([send<ServerData>('GET', 'purchasing'), names(placeIds)]);
      return {
        suppliers: data.suppliers.map(({ contact, phone, address, industry, ...s }) => ({
          ...s,
          contact: contact ?? '',
          phone: phone ?? '',
          address: address ?? '',
          industry: (industry ?? 'FASHION').toLowerCase() as Industry,
        })),
        orders: data.orders.map(({ branchId, status, note, cancelReason, lines, ...o }) => ({
          ...o,
          placeId: branchId,
          status: status.toLowerCase() as OrderStatus,
          note: note ?? '',
          cancelReason: cancelReason ?? '',
          lines: lines.map(({ variantId, unitPrice, ...l }) => ({ ...l, itemId: variantId, price: unitPrice })),
        })),
        receipts: data.receipts.map(({ branchId, status, noOrderReason, receivedBy, deliverer, receivedAt, lines, ...r }) => ({
          ...r,
          placeId: branchId,
          status: status.toLowerCase() as 'draft' | 'confirmed',
          noOrderReason: noOrderReason ?? '',
          receiver: nameOf.get(receivedBy) ?? '',
          deliverer: deliverer ?? '',
          day: isoDate(new Date(receivedAt)),
          lines: lines.map(({ variantId, rejectReason, decision, unitCost, ...l }) => ({
            ...l,
            itemId: variantId,
            reason: rejectReason,
            decision: (decision?.toLowerCase() ?? null) as Decision | null,
            cost: unitCost,
          })),
        })),
      };
    },
    async saveSupplier({ industry, ...input }, id) {
      await send(id ? 'PUT' : 'POST', id ? `suppliers/${id}` : 'suppliers', { ...input, industry: industry.toUpperCase() });
    },
    async setSupplierActive(id, active) {
      await send('PUT', `suppliers/${id}/active`, { active });
    },
    async saveOrder({ placeId, lines, ...input }, id) {
      const body = {
        ...input,
        branchId: placeId,
        lines: lines.map(({ itemId, quantity, price }) => ({ variantId: itemId, quantity, unitPrice: price })),
      };
      if (!id) return (await send<{ id: string }>('POST', 'purchase-orders', body)).id;
      await send('PUT', `purchase-orders/${id}`, body);
      return id;
    },
    async cancelOrder(id, reason) {
      await send('POST', `purchase-orders/${id}/cancel`, { reason });
    },
    async reorder(id) {
      return (await send<{ id: string }>('POST', `purchase-orders/${id}/reorder`)).id;
    },
    async saveReceipt({ placeId, lines, ...input }, id) {
      const body = {
        ...input,
        branchId: placeId,
        lines: lines.map(({ itemId, reason, decision, cost, ...l }) => ({
          ...l,
          variantId: itemId,
          rejectReason: reason,
          decision: decision?.toUpperCase() ?? null,
          unitCost: cost,
        })),
      };
      if (!id) return (await send<{ id: string }>('POST', 'goods-receipts', body)).id;
      await send('PUT', `goods-receipts/${id}`, body);
      return id;
    },
    async correctPrices(id, prices) {
      await send('PUT', `goods-receipts/${id}/prices`, {
        lines: prices.map(({ lineId, cost }) => ({ lineId, unitCost: cost })),
      });
    },
  };
}
