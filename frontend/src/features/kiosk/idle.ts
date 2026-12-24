export const ADMIN_TIMEOUT = 120_000;

/** Kiểm tra lại mốc giờ khi trình duyệt đánh thức tab đang ngủ. */
export function watchIdle(target: EventTarget, signOut: () => void, now = Date.now) {
  let deadline = now() + ADMIN_TIMEOUT;
  let timer = setTimeout(check, ADMIN_TIMEOUT);
  const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'];

  function check() {
    clearTimeout(timer);
    const remaining = deadline - now();
    if (remaining <= 0) {
      stop();
      signOut();
    } else {
      timer = setTimeout(check, remaining);
    }
  }

  function activity() {
    const time = now();
    if (time >= deadline) check();
    else deadline = time + ADMIN_TIMEOUT;
  }

  function stop() {
    clearTimeout(timer);
    events.forEach((name) => target.removeEventListener(name, activity, true));
    target.removeEventListener('visibilitychange', check);
  }

  events.forEach((name) => target.addEventListener(name, activity, true));
  target.addEventListener('visibilitychange', check);
  return stop;
}
