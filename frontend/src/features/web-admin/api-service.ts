import type { Api } from '../../lib/api.ts';
import { fullHome, type Home } from '../shop/shelf.ts';
import type { Block, Board, Person, Seat, WebAdmin } from './types.ts';

const BASE = 'commerce/v1/';
/** "09:00:00" → "09:00" */
const hour = (time: string) => time.slice(0, 5);

export function createWebAdmin(api: Pick<Api, 'call' | 'url'>): WebAdmin {
  const get = <T>(path: string) => api.call<T>('GET', BASE + path);
  const send = (method: string, path: string, body?: object) => api.call<void>(method, BASE + path, { body });
  return {
    orders: () => get('web-orders'),
    tickets: () => get('web-returns'),
    products: () => get('web-products'),
    reviews: () => get('web-reviews'),
    async board(store) {
      const { bookings, seats, blocks } = await get<Board>(`bookings?store=${store}`);
      return {
        bookings: bookings.map((b) => ({ ...b, time: hour(b.time) })),
        seats: seats.map((s: Seat) => ({ ...s, time: hour(s.time) })),
        blocks: blocks.map((b: Block) => ({ ...b, from: hour(b.from), to: hour(b.to) })),
      };
    },
    async people(store) {
      const rows = await api.call<(Person & { working: boolean })[]>('GET', `identity/v1/branches/${store}/people`);
      return rows.filter((p) => p.working).map(({ id, name }) => ({ id, name }));
    },
    promos: () => get('promos'),
    settings: () => get('web-settings'),
    home: async () => fullHome((await get<{ home: Home | null }>('web-home')).home),

    orderStep: (id, step, body) => send('POST', `web-orders/${id}/${step}`, body),
    ticketStep: (id, step, body) => send('POST', `web-returns/${id}/${step}`, body),
    saveProduct: (id, input) => send('PUT', `web-products/${id}`, input),
    hideProduct: (id) => send('POST', `web-products/${id}/hide`),
    reply: (id, text) => send('PUT', `web-reviews/${id}/reply`, { text }),
    hideReview: (id, text) => send('POST', `web-reviews/${id}/hide`, { text }),
    showReview: (id) => send('POST', `web-reviews/${id}/show`),
    assign: (id, person) => send('PUT', `bookings/${id}/assignee`, { personId: person?.id ?? null, name: person?.name ?? null }),
    noShow: (id) => send('POST', `bookings/${id}/no-show`),
    setSeats: (store, seats) => send('PUT', `booking-seats/${store}`, { seats }),
    block: (store, input) => send('POST', 'booking-blocks', { store, ...input }),
    unblock: (id) => send('DELETE', `booking-blocks/${id}`),
    savePromo: (input, id) => send(id ? 'PUT' : 'POST', id ? `promos/${id}` : 'promos', input),
    setPromoActive: (id, active) => send('PUT', `promos/${id}/active`, { active }),
    saveSettings: (rules) => send('PUT', 'web-settings', rules),
    saveHome: (home) => send('PUT', 'web-home', home),
    photoUrl: (photo) => (photo.startsWith('data:') ? photo : api.url(`${BASE}shop/photos/${photo}`)),
  };
}
