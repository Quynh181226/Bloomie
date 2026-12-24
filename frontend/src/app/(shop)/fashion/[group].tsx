import { useLocalSearchParams } from 'expo-router';

import { groupParams, sectionMetadata, SectionPage } from '@/features/shop/section-page';

export const generateStaticParams = () => groupParams('fashion');
export const generateMetadata = (_: unknown, { group }: Record<string, string | string[]>) => sectionMetadata('fashion', group);

export default function Page() {
  const { group } = useLocalSearchParams<{ group: string }>();
  return <SectionPage department="fashion" group={group} />;
}
