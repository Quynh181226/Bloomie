import type { ReactNode } from 'react';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { InputField } from '@/components/ui/input-field';

import type { BankForm } from '../returns';
import { Card, Title } from './parts';

/** Ngân hàng MẪU, chưa nối danh sách ngân hàng thật. */
const BANKS = ['Ngân hàng mẫu', 'Ngân hàng mẫu B', 'Ngân hàng mẫu C'];
export const NO_BANK: BankForm = { bank: BANKS[0], owner: '', account: '' };

type Props = { bank: BankForm; errors: Partial<BankForm>; onChange: (bank: BankForm) => void; children?: ReactNode };

export function BankCard({ bank, errors, onChange, children }: Props) {
  return (
    <Card className="gap-[16px]">
      <Title level={3}>Tài khoản nhận tiền</Title>
      <View className="gap-[16px] md:flex-row">
        <View className="md:min-w-0 md:flex-1">
          <SelectField label="Ngân hàng" options={BANKS.map((name) => ({ value: name, label: name }))} value={bank.bank} error={errors.bank} onChange={(value) => onChange({ ...bank, bank: value })} />
        </View>
        <View className="md:min-w-0 md:flex-1">
          <InputField label="Tên chủ tài khoản" placeholder="THU TRANG" autoCapitalize="characters" value={bank.owner} error={errors.owner} onChangeText={(owner) => onChange({ ...bank, owner: owner.toUpperCase() })} />
        </View>
      </View>
      <View className="md:w-1/2 md:pr-[8px]">
        <InputField label="Số tài khoản" placeholder="0112 2334 4471" inputMode="numeric" autoComplete="off" maxLength={24} value={bank.account} error={errors.account} onChangeText={(account) => onChange({ ...bank, account })} />
      </View>
      {children}
    </Card>
  );
}
