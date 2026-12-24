import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';

import { MissingScreen } from '@/features/shop/screens/missing';
import { ProductScreen } from '@/features/shop/screens/product';
import { findProduct, PRODUCTS } from '@/features/shop/store';

export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));

export function generateMetadata(_: unknown, { slug }: Record<string, string | string[]>): Metadata {
  const product = findProduct(String(slug));
  return product ? { title: `${product.name} | Bloomie`, description: product.description } : { title: 'Bloomie' };
}

export default function ProductPage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const product = findProduct(slug);
  return product ? <ProductScreen key={slug} product={product} /> : <MissingScreen />;
}
