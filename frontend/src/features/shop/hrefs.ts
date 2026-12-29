import type { Href } from 'expo-router';

import { slugOf } from '@/lib/slug';

import type { BookingKind } from './types';

export const productHref = (slug: string) => `/products/${slug}` as Href;
export const reviewsHref = (slug: string) => `/products/${slug}/reviews` as Href;
export const brandHref = (brand: string) => `/brands/${slugOf(brand)}` as Href;
export const bookingHref = (kind: BookingKind) => `/services/booking?service=${kind}` as Href;
export const searchHref = (query: string) => `/search?q=${encodeURIComponent(query)}` as Href;
export const kindHref = (section: string, group: string, kind: string) => `/${section}/${group}?kind=${slugOf(kind)}` as Href;
