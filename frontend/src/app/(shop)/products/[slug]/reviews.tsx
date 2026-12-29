import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';

import { UnknownScreen } from '@/features/shop/screens/errors';
import { ReviewsScreen } from '@/features/shop/screens/reviews';
import { findProduct, PRODUCTS } from '@/features/shop/store';

export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));

export function generateMetadata(_: unknown, { slug }: Record<string, string | string[]>): Metadata {
  const product = findProduct(String(slug));
  return { title: product ? `Đánh giá ${product.name} | Bloomie` : 'Bloomie' };
}

export default function ReviewsPage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const product = findProduct(slug);
  return product ? <ReviewsScreen key={slug} product={product} /> : <UnknownScreen />;
}
