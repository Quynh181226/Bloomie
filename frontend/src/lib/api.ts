/** Chỗ cất một chuỗi bí mật ở máy. */
export type Vault = { get(): string | null; set(value: string | null): void };
export type TokenPair = { accessToken: string; refreshToken: string };
type Options = { body?: object; headers?: Record<string, string> };

const TIMEOUT = 15_000;

/** Server có trả lời nhưng từ chối. `code` để phân biệt, `message` là câu tiếng Việt của server. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly body: Record<string, unknown>;

  constructor(status: number, body: Record<string, unknown>) {
    super(String(body.detail ?? `HTTP ${status}`));
    this.status = status;
    this.code = String(body.code ?? '');
    this.body = body;
  }
}

/** Lý do để hiện cho người dùng: câu của server khi server từ chối, còn lại coi như lỗi kết nối. */
export const reasonOf = (error: unknown) =>
  error instanceof ApiError && error.status < 500 && error.status !== 401
    ? error.message
    : 'Chưa lưu được. Kiểm tra mạng rồi thử lại.';

export type Api = ReturnType<typeof createApi>;

/**
 * Gọi API qua Gateway. Access token chỉ ở trong bộ nhớ, hết hạn thì tự làm mới rồi gọi lại.
 * Mỗi refresh token chỉ dùng một lần, nên nhiều lần gọi cùng lúc phải chung một lượt làm mới.
 */
export function createApi(baseUrl: string, vault: Vault) {
  let access: string | null = null;
  /** Tăng mỗi khi đăng nhập hoặc đăng xuất, để lần gọi cũ không dùng nhầm phiên của người sau. */
  let session = 0;
  let refreshing: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  /** Gọi không kèm phiên đăng nhập. */
  async function send<T>(method: string, path: string, { body, headers }: Options = {}): Promise<T> {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT);
    try {
      const reply = await fetch(`${baseUrl}/api/${path}`, {
        method,
        signal: abort.signal,
        headers: { ...(body ? { 'Content-Type': 'application/json' } : null), ...headers },
        body: body && JSON.stringify(body),
      });
      const data = parse(await reply.text());
      if (!reply.ok) throw new ApiError(reply.status, data);
      return data as T;
    } finally {
      clearTimeout(timer);
    }
  }

  function keep(pair: TokenPair) {
    access = pair.accessToken;
    vault.set(pair.refreshToken);
  }

  function forget() {
    session++;
    access = null;
    refreshing = null;
    vault.set(null);
  }

  function refresh() {
    if (!refreshing) {
      const run = renew().finally(() => {
        if (refreshing === run) refreshing = null;
      });
      refreshing = run;
    }
    return refreshing;
  }

  async function renew() {
    const mine = session;
    const refreshToken = vault.get();
    if (!refreshToken) throw new ApiError(401, { code: 'SESSION_EXPIRED' });
    try {
      const pair = await send<TokenPair>('POST', 'identity/v1/auth/refresh', { body: { refreshToken } });
      if (mine === session) keep(pair);
    } catch (e) {
      if (mine === session && e instanceof ApiError && e.status === 401) {
        forget();
        listeners.forEach((tell) => tell());
      }
      throw e;
    }
  }

  /** Gọi với tư cách người đang đăng nhập. */
  async function call<T>(method: string, path: string, options: Options = {}): Promise<T> {
    const mine = session;
    const attempt = () => {
      if (mine !== session) throw new ApiError(401, { code: 'SESSION_EXPIRED' });
      return send<T>(method, path, { ...options, headers: { ...options.headers, Authorization: `Bearer ${access}` } });
    };
    if (!access) await refresh();
    const used = access;
    try {
      return await attempt();
    } catch (e) {
      if (!(e instanceof ApiError && e.code === 'UNAUTHENTICATED') || mine !== session) throw e;
      if (access === used) await refresh();
      return attempt();
    }
  }

  return {
    send,
    call,
    /** Địa chỉ đầy đủ, dùng cho ảnh. */
    url: (path: string) => `${baseUrl}/api/${path}`,
    hasSession: () => vault.get() !== null,
    /** Bắt đầu dùng phiên vừa nhận. */
    open(pair: TokenPair) {
      forget();
      keep(pair);
    },
    /** Đăng xuất: máy quên phiên ngay, server được báo sau. */
    async close() {
      const refreshToken = vault.get();
      forget();
      if (refreshToken) await send('POST', 'identity/v1/auth/logout', { body: { refreshToken } }).catch(() => {});
    },
    /** Báo khi server không nhận phiên nữa. */
    onExpired(tell: () => void) {
      listeners.add(tell);
      return () => {
        listeners.delete(tell);
      };
    },
  };
}

function parse(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text) ?? {};
  } catch {
    return {};
  }
}
