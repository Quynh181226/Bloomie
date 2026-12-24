import type { Href } from 'expo-router';

import { slugOf } from '@/lib/slug';

export const productHref = (slug: string) => `/products/${slug}` as Href;
export const kindHref = (section: string, group: string, kind: string) => `/${section}/${group}?kind=${slugOf(kind)}` as Href;
