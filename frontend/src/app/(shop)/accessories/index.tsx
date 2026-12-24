import { sectionMetadata, SectionPage } from '@/features/shop/section-page';

export const generateMetadata = () => sectionMetadata('accessories');

export default function Page() {
  return <SectionPage department="accessories" />;
}
