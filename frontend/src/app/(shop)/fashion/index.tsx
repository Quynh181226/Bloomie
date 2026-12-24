import { sectionMetadata, SectionPage } from '@/features/shop/section-page';

export const generateMetadata = () => sectionMetadata('fashion');

export default function Page() {
  return <SectionPage department="fashion" />;
}
