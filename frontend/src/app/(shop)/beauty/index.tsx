import { sectionMetadata, SectionPage } from '@/features/shop/section-page';

export const generateMetadata = () => sectionMetadata('beauty');

export default function Page() {
  return <SectionPage department="beauty" />;
}
