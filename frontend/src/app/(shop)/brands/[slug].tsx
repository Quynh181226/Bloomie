import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';

import { BrandScreen, findBrand } from '@/features/shop/screens/brands';
import { BRANDS } from '@/features/shop/store';
import { slugOf } from '@/lib/slug';

export const generateStaticParams = () => BRANDS.map(([name]) => ({ slug: slugOf(name) }));

export function generateMetadata(_: unknown, { slug }: Record<string, string | string[]>): Metadata {
  const brand = findBrand(String(slug));
  return brand ? { title: `${brand[0]} | Bloomie`, description: `${brand[0]}: ${brand[1].toLowerCase()} ở Bloomie.` } : { title: 'Bloomie' };
}

export default function BrandPage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <BrandScreen key={slug} slug={slug} />;
}
