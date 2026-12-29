import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { CellInput } from '@/components/ui/cell-input';
import { CellSelect, SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { showDate } from '@/features/products/rules';
import { formatDateTyping } from '@/features/settings/rules';
import { Found } from '@/features/stock/found';
import { itemName, onlyMatch, parseCount, searchItems } from '@/features/stock/rules';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { Missing, PriceCell, receiptHref, receiveHref, TextLink, TwoLines, useItemName } from './parts';
import { usePurchasing } from './provider';
import { checkCount, countFrom, type CountRow, countRows, differences, findOrders, orderedTotal, toReceiptLines } from './rules';
import { purchasingService } from './service';
import { type CountDraft, type Decision, type Order, REASON_NAMES, type Receipt, type RejectReason } from './types';

const DATE_HINT = 'dd/mm/yyyy';
/** Lô hết hạn do máy tự từ chối nên không có trong danh sách chọn. */
const REASONS = Object.entries(REASON_NAMES)
  .filter(([value]) => value !== 'EXPIRED')
  .map(([value, label]) => ({ value: value as RejectReason, label }));

/** W-52 · Nhận hàng: tìm đơn, đếm, so với đơn rồi xác nhận nhập kho (FR-INV-04 → 06). */
export function Receive() {
  const { order: orderId, receipt: receiptId, none } = useLocalSearchParams<{ order?: string; receipt?: string; none?: string }>();
  const { orders, receipts, loading, error, canReceive } = usePurchasing();
  if (!canReceive) return <Redirect href="/admin/purchasing" />;
  if (loading || error) return <Missing what="phiếu này" />;

  // Đơn đang có người đếm dở thì mở lại phiếu nháp đó.
  const draft = receipts.find((r) => (receiptId ? r.id === receiptId : !!orderId && r.orderId === orderId));
  if (draft?.status === 'confirmed') return <Redirect href={receiptHref(draft)} />;
  const order = orders.find((o) => o.id === (draft?.orderId ?? orderId));
  if (receiptId ? !draft : orderId && order?.status !== 'sent') return <Missing what="đơn đang chờ nhận này" />;
  if (!draft && !order && !none) return <PickOrder />;
  return <Counting key={draft?.id ?? order?.id ?? 'none'} order={order ?? null} draft={draft ?? null} />;
}

/** Bước đầu: tìm đơn bằng mã, gõ 3 số cuối cũng ra (D-090). */
function PickOrder() {
  const router = useRouter();
  const { orders, receipts, suppliers, supplierName, placeName } = usePurchasing();
  const nameOf = useItemName();
  const [text, setText] = useState('');
  const waiting = orders.filter((o) => o.status === 'sent');
  const found = findOrders(waiting, suppliers, text);
  const open = (o: Order) => router.push(receiveHref(o.id));

  const columnsFor = (compact: boolean): Column<Order>[] => [
    {
      key: 'order',
      title: 'Đơn đặt',
      width: compact ? 200 : 260,
      grow: true,
      render: (o) => (
        <View>
          <TwoLines
            notes={[
              supplierName(o.supplierId),
              placeName?.(o.placeId),
              o.lines.slice(0, 2).map((l) => `${nameOf(l.itemId)} × ${l.ordered}`).join(', ') + (o.lines.length > 2 ? ` và ${o.lines.length - 2} món nữa` : ''),
              compact && o.expectedOn && `dự kiến về ${showDate(o.expectedOn)}`,
            ]}>
            {o.code}
          </TwoLines>
          {receipts.some((r) => r.orderId === o.id) ? (
            <View className="pb-[8px]">
              <Badge kind="draft" label="Đang đếm dở" />
            </View>
          ) : null}
        </View>
      ),
    },
    ...(compact
      ? []
      : ([
          { key: 'expected', title: 'Dự kiến về', width: 122, render: (o) => (o.expectedOn ? showDate(o.expectedOn) : '–') },
          { key: 'ordered', title: 'SL đặt', width: 80, align: 'right', render: orderedTotal },
        ] satisfies Column<Order>[])),
    {
      key: 'action',
      title: '',
      width: 120,
      align: 'center',
      render: (o) => <TextLink label="Nhận hàng" name={`Nhận hàng ${o.code}`} onPress={() => open(o)} />,
    },
  ];

  return (
    <Page
      title="Nhận hàng"
      actions={
        <RaisedButton
          label="Hàng về không có đơn"
          kind="secondary"
          height={53}
          paddingX={20}
          onPress={() => router.push('/admin/purchasing/receive?none=1')}
        />
      }>
      {(inner) => (
        <>
          <InputField
            label="Tìm đơn đặt"
            placeholder="Mã đơn, gõ 3 số cuối cũng được"
            autoCapitalize="none"
            autoFocus
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => {
              if (found.length === 1) open(found[0]);
            }}
          />
          <DataTable
            label="Đơn đang chờ nhận"
            columns={columnsFor(inner < 700)}
            rows={found}
            rowKey={(o) => o.id}
            empty={
              waiting.length
                ? 'Không có đơn đang chờ nào khớp. Xem lại mã trên phiếu giao, hoặc hỏi Quản lý.'
                : 'Không có đơn nào đang chờ giao.'
            }
          />
        </>
      )}
    </Page>
  );
}

function Counting({ order, draft }: { order: Order | null; draft: Receipt | null }) {
  const router = useRouter();
  const { user } = useSession();
  const { suppliers, supplierName, stock, itemOf, places, seesPrice, today, reload, saved } = usePurchasing();
  const { busy, failure, run } = useRun();
  const [lines, setLines] = useState<CountDraft[]>(() => countFrom(order, draft));
  const [supplierId, setSupplierId] = useState(order?.supplierId ?? draft?.supplierId ?? null);
  const [placeId, setPlaceId] = useState(order?.placeId ?? draft?.placeId ?? (places.length === 1 ? places[0].id : null));
  const [reason, setReason] = useState(draft?.noOrderReason ?? '');
  const [deliverer, setDeliverer] = useState(draft?.deliverer ?? '');
  const [text, setText] = useState('');
  // Chỉ báo thiếu sau lần bấm Xác nhận đầu tiên.
  const [tried, setTried] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [signed, setSigned] = useState(false);

  const rows = countRows(lines, itemOf, order, today);
  const problem = (!placeId && 'Hãy chọn nơi nhận.') || checkCount(rows, order, { reason, supplierId });
  const open = rows.filter((r) => r.question && !r.line.decision).length;
  const total = rows.reduce((sum, r) => sum + r.accepted, 0);
  const priced = seesPrice ? rows.filter((r) => r.orderPrice !== null && r.line.cost !== null && r.line.cost !== r.orderPrice) : [];

  const matched = searchItems(stock.items.filter((i) => !i.hidden), text);
  const found = matched.filter((i) => i.industry === 'cosmetic' || !lines.some((l) => l.itemId === i.id));

  const change = (key: number, part: Partial<CountDraft>) => setLines((now) => now.map((l) => (l.key === key ? { ...l, ...part } : l)));
  /** Lô khác của một món thì nằm ngay dưới lô trước. */
  function add(itemId: string, delivered: number | null = null) {
    const key = Math.max(0, ...lines.map((l) => l.key)) + 1;
    const last = lines.findLastIndex((l) => l.itemId === itemId);
    const cost = last < 0 ? null : lines[last].cost;
    const line: CountDraft = { key, itemId, lotNo: '', expiry: '', delivered, rejected: 0, reason: null, decision: null, cost };
    setLines(last < 0 ? [...lines, line] : lines.toSpliced(last + 1, 0, line));
  }

  function save(confirm: boolean) {
    let id = draft?.id ?? '';
    void run(async () => {
      try {
        id = await purchasingService.saveReceipt(
          { placeId: placeId!, orderId: order?.id ?? null, supplierId, noOrderReason: reason.trim(), deliverer: deliverer.trim(), confirm, lines: toReceiptLines(rows, confirm) },
          draft?.id,
        );
      } catch (e) {
        // Người khác có thể vừa nhận đơn này, tải lại để thấy đúng tình trạng.
        void reload();
        throw e;
      }
      await saved(confirm ? `Đã nhập kho ${total} món` : 'Đã lưu phiếu nháp');
    }, () => router.replace(confirm ? receiptHref({ id, status: 'confirmed' }) : '/admin/purchasing/receipts'));
  }

  const canSaveDraft = !!placeId && !!supplierId && !!lines.length;
  const isSecondLot = (row: CountRow) => lines.findIndex((l) => l.itemId === row.item.id) !== lines.indexOf(row.line);
  const inOrder = (row: CountRow) => !!order?.lines.some((l) => l.itemId === row.item.id);
  /** Dòng có trong đơn thì không bỏ được, không giao thì ghi 0. */
  const canRemove = (row: CountRow) => isSecondLot(row) || !inOrder(row);

  const links = (row: CountRow) => {
    const name = itemName(row.item);
    return (
      <View className="flex-row gap-[12px]">
        {row.item.industry === 'cosmetic' ? <TextLink label="Thêm lô" name={`Thêm lô ${name}`} onPress={() => add(row.item.id)} /> : null}
        {canRemove(row) ? (
          <TextLink label="Bỏ dòng" name={`Bỏ dòng ${name}`} onPress={() => setLines(lines.filter((l) => l !== row.line))} />
        ) : null}
      </View>
    );
  };
  const count = (row: CountRow, part: 'delivered' | 'rejected', label: string) => ({
    label,
    inputMode: 'numeric' as const,
    selectTextOnFocus: true,
    value: String((part === 'rejected' ? row.rejected || row.line.rejected : row.line.delivered) ?? ''),
    onChangeText: (typed: string) => change(row.line.key, { [part]: parseCount(typed), decision: null }),
  });
  /** Số từ chối do máy tính ra thì không gõ được. */
  const locked = (row: CountRow) => row.expired || row.line.decision === 'reject';

  const columns: Column<CountRow>[] = [
    {
      key: 'item',
      title: 'Hàng',
      width: 158,
      grow: true,
      render: (r) => (
        <View className={r.item.industry === 'cosmetic' || canRemove(r) ? 'pt-[8px]' : 'py-[8px]'}>
          <Txt className="text-[16px] leading-[22px] font-semibold">{itemName(r.item)}</Txt>
          {links(r)}
        </View>
      ),
    },
    { key: 'ordered', title: 'SL đặt', width: 68, align: 'right', render: (r) => r.ordered ?? (order && !inOrder(r) ? 0 : order ? '' : '–') },
    {
      key: 'delivered',
      title: 'Thực giao',
      width: 88,
      align: 'right',
      render: (r) => <CellInput boxed right bad={tried && !!(r.errors.delivered || r.errors.rejected)} {...count(r, 'delivered', `Thực giao ${itemName(r.item)}`)} />,
    },
    {
      key: 'rejected',
      title: 'Từ chối',
      width: 78,
      align: 'right',
      render: (r) =>
        locked(r) ? r.rejected : <CellInput boxed right bad={!!r.errors.rejected} {...count(r, 'rejected', `Từ chối ${itemName(r.item)}`)} />,
    },
    {
      key: 'reason',
      title: 'Lý do từ chối',
      width: 150,
      render: (r) =>
        locked(r) ? (
          <Txt className={`text-[16px] leading-[22px] ${r.expired ? 'font-semibold text-danger' : ''}`}>{r.reason ? REASON_NAMES[r.reason] : '–'}</Txt>
        ) : r.rejected ? (
          <CellSelect
            label={`Lý do từ chối ${itemName(r.item)}`}
            options={REASONS}
            value={r.line.reason}
            onChange={(next) => change(r.line.key, { reason: next })}
            bad={tried && !!r.errors.reason}
          />
        ) : (
          '–'
        ),
    },
    {
      key: 'lot',
      title: 'Lô',
      width: 96,
      render: (r) =>
        r.item.industry === 'cosmetic' ? (
          <CellInput
            boxed
            label={`Số lô ${itemName(r.item)}`}
            autoCapitalize="characters"
            maxLength={40}
            bad={tried && !!r.errors.lotNo}
            value={r.line.lotNo}
            onChangeText={(lotNo) => change(r.line.key, { lotNo })}
          />
        ) : (
          '–'
        ),
    },
    {
      key: 'expiry',
      title: 'Hạn dùng',
      width: 130,
      render: (r) =>
        r.item.industry === 'cosmetic' ? (
          <CellInput
            boxed
            label={`Hạn dùng ${itemName(r.item)}`}
            placeholder={DATE_HINT}
            inputMode="numeric"
            bad={r.expired || (tried && !!r.errors.expiry)}
            value={r.line.expiry}
            onChangeText={(typed) => change(r.line.key, { expiry: formatDateTyping(typed), decision: null })}
          />
        ) : (
          '–'
        ),
    },
    ...(seesPrice
      ? ([
          {
            key: 'cost',
            title: 'Giá nhập',
            width: 112,
            align: 'right',
            render: (r) => <PriceCell label={`Giá nhập ${itemName(r.item)}`} value={r.line.cost} onChange={(cost) => change(r.line.key, { cost })} />,
          },
        ] satisfies Column<CountRow>[])
      : []),
    {
      key: 'accepted',
      title: 'Nhập kho',
      width: 96,
      align: 'right',
      render: (r) => <Txt className="text-right text-[16px] leading-[22px] font-bold">{r.accepted}</Txt>,
    },
  ];

  const card = (r: CountRow) => (
    <Panel key={r.line.key} title={itemName(r.item)} action={r.ordered === null ? undefined : <Txt className="text-[16px] leading-[22px] text-muted">Đặt {r.ordered}</Txt>}>
      <View className="flex-row gap-[12px]">
        <View className="min-w-0 flex-1">
          <InputField {...count(r, 'delivered', 'Thực giao')} error={tried ? r.errors.delivered : undefined} />
        </View>
        <View className="min-w-0 flex-1">
          <InputField {...count(r, 'rejected', 'Từ chối')} readOnly={locked(r)} error={r.errors.rejected} />
        </View>
      </View>
      {locked(r) ? (
        <Txt className={`text-[16px] leading-[22px] ${r.expired ? 'font-semibold text-danger' : ''}`}>
          Lý do từ chối: {r.reason ? REASON_NAMES[r.reason] : ''}
        </Txt>
      ) : r.rejected ? (
        <SelectField
          label="Lý do từ chối"
          options={REASONS}
          value={r.line.reason}
          onChange={(next) => change(r.line.key, { reason: next })}
          error={tried ? r.errors.reason : undefined}
        />
      ) : null}
      {r.item.industry === 'cosmetic' ? (
        <View className="flex-row gap-[12px]">
          <View className="min-w-0 flex-1">
            <InputField
              label="Lô"
              autoCapitalize="characters"
              maxLength={40}
              value={r.line.lotNo}
              error={tried ? r.errors.lotNo : undefined}
              onChangeText={(lotNo) => change(r.line.key, { lotNo })}
            />
          </View>
          <View className="min-w-0 flex-1">
            <InputField
              label="Hạn dùng"
              placeholder={DATE_HINT}
              inputMode="numeric"
              value={r.line.expiry}
              error={r.expired ? 'Lô đã hết hạn' : tried ? r.errors.expiry : undefined}
              onChangeText={(typed) => change(r.line.key, { expiry: formatDateTyping(typed), decision: null })}
            />
          </View>
        </View>
      ) : null}
      {seesPrice ? <MoneyField label="Giá nhập" value={r.line.cost} onChange={(cost) => change(r.line.key, { cost })} /> : null}
      <View className="flex-row items-center justify-between">
        {links(r)}
        <Txt className="text-[16px] leading-[22px] font-bold">Nhập kho {r.accepted}</Txt>
      </View>
    </Panel>
  );

  const noLot = tried && rows.some((r) => r.item.industry === 'cosmetic' && (r.errors.lotNo || r.errors.expiry));
  const alert = failure || (tried && noLot && 'Mỹ phẩm phải có số lô và hạn dùng. Bổ sung hoặc chuyển dòng sang từ chối.') || (tried && problem) || '';

  return (
    <Page
      title={order ? `Nhận hàng theo ${order.code}` : 'Nhận hàng không có đơn đặt'}
      actions={
        <>
          <RaisedButton label="Lưu nháp" kind="secondary" height={53} paddingX={20} disabled={!canSaveDraft} busy={busy} onPress={() => save(false)} />
          <RaisedButton
            label="Xác nhận nhập kho"
            height={53}
            paddingX={20}
            busy={busy}
            onPress={() => {
              setTried(true);
              if (!problem) setConfirming(true);
            }}
          />
        </>
      }>
      {(inner) => {
        const narrow = inner < 700;
        const cell = { flexGrow: 1, flexShrink: 1, flexBasis: narrow ? '45%' : 200, minWidth: 0 } as const;
        const wideCell = { ...cell, flexBasis: narrow ? '100%' : 260 } as const;
        return (
          <>
            <Panel title={order ? `${order.code} · ${supplierName(order.supplierId)}` : 'Thông tin phiếu'}>
              <View className="flex-row flex-wrap gap-[12px]">
                {order ? null : (
                  <View style={wideCell}>
                    <SelectField
                      label="Nhà cung cấp"
                      options={suppliers.filter((s) => s.active || s.id === supplierId).map((s) => ({ value: s.id, label: s.name }))}
                      value={supplierId}
                      onChange={setSupplierId}
                      error={tried && !supplierId ? 'Cần chọn nhà cung cấp' : undefined}
                    />
                  </View>
                )}
                {!order && places.length > 1 ? (
                  <View style={wideCell}>
                    <SelectField
                      label="Nơi nhận"
                      options={places.map((p) => ({ value: p.id, label: p.place.name }))}
                      value={placeId}
                      onChange={setPlaceId}
                      disabled={!!draft}
                      error={tried && !placeId ? 'Hãy chọn nơi nhận' : undefined}
                    />
                  </View>
                ) : null}
                <View style={cell}>
                  <InputField label="Ngày nhận" readOnly value={showDate(today)} />
                </View>
                <View style={cell}>
                  <InputField label="Người nhận" readOnly value={user?.name ?? ''} />
                </View>
              </View>
              {order ? null : (
                <InputField
                  label="Lý do nhận không có đơn (bắt buộc)"
                  maxLength={300}
                  value={reason}
                  onChangeText={setReason}
                  error={tried && !reason.trim() ? 'Hãy ghi lý do' : undefined}
                />
              )}
            </Panel>
            {alert ? <Banner error>{alert}</Banner> : null}
            {order ? null : <Banner warn>Phiếu không có đơn đặt phải ghi lý do. Không cần chờ Quản lý duyệt.</Banner>}
            {order && !alert && !open ? (
              <Banner>Máy điền sẵn số đã đặt. Đếm hàng thật, đúng thì xác nhận, lệch thì sửa ô Thực giao hoặc Từ chối.</Banner>
            ) : null}
            {open ? <Banner warn>{`Có ${open} điểm bạn cần quyết trước khi xác nhận.`}</Banner> : null}
            {priced.map((r) => (
              <Banner warn key={r.line.key}>
                {`${itemName(r.item)}: giá nhập ${money(r.line.cost!)} ${r.line.cost! > r.orderPrice! ? 'cao' : 'thấp'} hơn giá đặt ${money(r.orderPrice!)}. Vẫn xác nhận được, phiếu sẽ có dấu lệch giá.`}
              </Banner>
            ))}
            {narrow ? (
              rows.map(card)
            ) : (
              <DataTable
                label="Hàng nhận"
                columns={columns}
                rows={rows}
                rowKey={(r) => String(r.line.key)}
                empty="Chưa có món nào. Tìm món ở ô Thêm hàng."
              />
            )}
            {rows.map((r) =>
              r.question ? (
                <Decide key={r.line.key} {...r.question} value={r.line.decision} onChange={(decision) => change(r.line.key, { decision })} />
              ) : null,
            )}
            {rows.map((r) =>
              r.expired ? (
                <Txt key={r.line.key} className="text-[14px] leading-[20px] text-muted">
                  {`${itemName(r.item)}: lô ${r.line.lotNo || 'này'} đã hết hạn nên máy tự từ chối, không cho chọn nhận.`}
                </Txt>
              ) : null,
            )}
            <InputField
              label={order ? 'Thêm hàng ngoài đơn' : 'Thêm hàng'}
              placeholder="Tên, SKU hoặc mã vạch"
              autoCapitalize="none"
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => {
                const only = onlyMatch(found, text);
                if (!only) return;
                add(only.id);
                setText('');
              }}
              submitBehavior="submit"
            />
            {text.trim() ? (
              <Found
                items={found}
                empty={matched.length ? 'Món này đã có trong phiếu.' : 'Không có món nào khớp. Hàng mới thì nhờ Quản lý thêm ở màn Hàng hóa trước.'}
                onPick={(item) => {
                  add(item.id);
                  if (found.length === 1) setText('');
                }}
              />
            ) : null}
            <Txt className="text-[14px] leading-[20px] text-muted">
              Nhập kho = Thực giao − Từ chối. Chỉ phần nhập kho mới tăng tồn.{order ? ' Nhận xong thì đơn đặt cũng xong, dù giao thiếu.' : ''}
            </Txt>
            {confirming ? (
              <Popup
                visible
                title={total ? `Nhập kho ${total} món?` : 'Từ chối hết, không nhập kho?'}
                onClose={() => setConfirming(false)}
                actions={
                  <>
                    <FlatButton label="Quay lại" onPress={() => setConfirming(false)} />
                    <FlatButton
                      kind="primary"
                      label={total ? 'Nhập kho' : 'Xác nhận'}
                      disabled={busy}
                      onPress={() => {
                        setSigned(true);
                        if (deliverer.trim()) save(true);
                      }}
                    />
                  </>
                }>
                <View className="gap-[16px]">
                  {order ? <Compare lines={differences(rows, order)} /> : null}
                  <InputField
                    label="Người giao đã đồng ý số lượng (bắt buộc)"
                    placeholder="Tên người giao"
                    maxLength={80}
                    value={deliverer}
                    onChangeText={setDeliverer}
                    error={signed && !deliverer.trim() ? 'Hãy ghi tên người giao' : undefined}
                  />
                  <Txt className="text-[14px] leading-[20px] text-muted">Xác nhận xong thì phiếu khóa, không sửa số lượng được nữa.</Txt>
                  {failure ? <ErrorLine>{failure}</ErrorLine> : null}
                </View>
              </Popup>
            ) : null}
          </>
        );
      }}
    </Page>
  );
}

/** So lần cuối với đơn đặt, trước khi nhập kho. */
function Compare({ lines }: { lines: string[] }) {
  if (!lines.length) return <Txt className="text-[16px] leading-[22px]">Hàng nhận khớp với đơn đặt.</Txt>;
  return (
    <View className="gap-[4px]">
      <Txt className="text-[16px] leading-[22px] font-semibold">Khác với đơn đặt:</Txt>
      {lines.map((line) => (
        <Txt key={line} className="text-[16px] leading-[22px]">
          {line}
        </Txt>
      ))}
    </View>
  );
}

type DecideProps = { title: string; note: string; value: Decision | null; onChange: (value: Decision) => void };

/** Một điểm người nhận tự quyết: nhận hay từ chối (BR-24, BR-26). */
function Decide({ title, note, value, onChange }: DecideProps) {
  const choice = (option: Decision, label: string) => (
    <Pressable
      role="radio"
      aria-label={`${label}, ${title}`}
      aria-checked={value === option}
      onPress={() => onChange(option)}
      style={{ outlineColor: colors.main }}
      className={`h-[44px] justify-center rounded-full border px-[18px] ${value === option ? 'border-ink bg-main-soft' : 'border-steel bg-surface hover:border-main'}`}>
      <Txt className={`text-[16px] leading-[22px] ${value === option ? 'font-semibold' : ''}`}>{label}</Txt>
    </Pressable>
  );
  return (
    <View className="flex-row flex-wrap items-center gap-[12px] rounded-[12px] border border-amber bg-surface px-[12px] py-[12px]">
      <Icon name="alert" size={24} color={colors.amber} />
      <View className="shrink grow" style={{ flexBasis: 200 }}>
        <Txt className="text-[16px] leading-[22px] font-semibold">{title}</Txt>
        <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt>
      </View>
      <View role="radiogroup" aria-label={title} className="flex-row gap-[8px]">
        {choice('accept', 'Nhận')}
        {choice('reject', 'Từ chối')}
      </View>
    </View>
  );
}
