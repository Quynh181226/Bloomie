import { useLocalSearchParams } from 'expo-router';

import { groupParams, sectionMetadata, SectionPage } from '@/features/shop/section-page';

export const generateStaticParams = () => groupParams('beauty');
export const generateMetadata = (_: unknown, { group }: Record<string, string | string[]>) => sectionMetadata('beauty', group);

export default function Page() {
  const { group } = useLocalSearchParams<{ group: string }>();
  return <SectionPage department="beauty" group={group} />;
}
