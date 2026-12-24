import { createServer, type IncomingHttpHeaders } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { TestContext } from 'node:test';

export type Seen = { route: string; body: Record<string, unknown> | null; headers: IncomingHttpHeaders };
type Answer = [status: number, body?: object];

/** Máy chủ HTTP nhỏ đóng vai Gateway. `answer` trả lời theo "METHOD đường-dẫn". */
export async function fakeGateway(t: TestContext, answer: (seen: Seen) => Answer | Promise<Answer>) {
  const seen: Seen[] = [];
  const server = createServer(async (req, res) => {
    let text = '';
    for await (const chunk of req) text += chunk;
    const one = {
      route: `${req.method} ${req.url!.replace('/api/identity/v1/', '')}`,
      body: text ? JSON.parse(text) : null,
      headers: req.headers,
    };
    seen.push(one);
    const [status, body] = await answer(one);
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(body && JSON.stringify(body));
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const stop = () => {
    server.closeAllConnections();
    server.close();
  };
  t.after(stop);
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    seen,
    stop,
    count: (route: string) => seen.filter((s) => s.route === route).length,
  };
}

export const memoryVault = (value: string | null = null) => ({
  get: () => value,
  set(next: string | null) {
    value = next;
  },
});
