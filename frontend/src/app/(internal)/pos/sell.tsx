import { Redirect } from 'expo-router';
import { useState } from 'react';

import { useTerminal } from '@/features/kiosk/terminal';
import { CounterSale } from '@/features/pos/screen';
import { getSeller } from '@/features/pos/seller';

/** Vào từ màn chờ sau khi nhập PIN. Mở thẳng địa chỉ này thì về màn chờ. */
export default function CounterSaleScreen() {
  const terminal = useTerminal();
  const [seller] = useState(getSeller);
  if (!terminal || !seller) return <Redirect href="/pos" />;
  return <CounterSale terminal={terminal} seller={seller.person} session={seller.session} />;
}
