import { useState } from 'react';

import { reasonOf } from './api';

/** Nút trong hộp thoại: khóa khi đang lưu, server từ chối thì giữ lại câu của server để hiện. */
export function useRun() {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  async function run(work: () => Promise<void>, done: () => void) {
    setBusy(true);
    setFailure('');
    try {
      await work();
      done();
    } catch (e) {
      setFailure(reasonOf(e));
    } finally {
      setBusy(false);
    }
  }
  return { busy, failure, run };
}
