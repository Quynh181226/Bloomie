import { slugOf } from '../../lib/slug.ts';
import { sectionOf } from './sections.ts';
import type { Product } from './types.ts';

const lower = (text: string) => text.normalize('NFC').toLowerCase();
const wordsOf = (text: string) => lower(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const groupName = (product: Product) => sectionOf(product.department).groups.find((g) => g.slug === product.group)!.name;

const cache = new Map<string, { name: string[]; other: string[] }>();
function indexOf(product: Product) {
  let found = cache.get(product.slug);
  if (!found) {
    const { name, brand, kind, colors, material, skin = [], needs = [] } = product;
    const other = [brand, kind, groupName(product), ...colors.map((c) => c.name), material ?? '', ...skin, ...needs];
    found = { name: wordsOf(name), other: other.flatMap(wordsOf) };
    cache.set(product.slug, found);
  }
  return found;
}

/** Chữ khách gõ có dấu thì so có dấu, gõ không dấu thì bỏ dấu cả hai bên. Từ cuối có thể đang gõ dở. */
function matcher(query: string, loose: boolean) {
  const tokens = wordsOf(query);
  return (words: string[]) =>
    tokens.map((token, i) => {
      const plain = slugOf(token);
      const exact = !loose && plain !== token;
      return words.some((word) => {
        const [have, want] = exact ? [word, token] : [slugOf(word), plain];
        return i === tokens.length - 1 ? have.startsWith(want) : have === want;
      });
    });
}

/** Tìm theo tên, thương hiệu, loại hàng, màu, chất liệu, loại da. Trùng ở tên đứng trước (FR-WEB-02). */
export function searchProducts(products: Product[], query: string): Product[] {
  const phrase = slugOf(query);
  if (!phrase) return [];
  const run = (loose: boolean) => {
    const match = matcher(query, loose);
    return products
      .map((product) => {
        const { name, other } = indexOf(product);
        const inName = match(name);
        const inOther = match(other);
        if (!inName.every((yes, i) => yes || inOther[i])) return { product, rank: 0 };
        const slug = slugOf(product.name);
        const rank = !inName.every(Boolean) ? 1 : slug.startsWith(phrase) ? 4 : `-${slug}`.includes(`-${phrase}`) ? 3 : 2;
        return { product, rank };
      })
      .filter(({ rank }) => rank > 0)
      .sort((a, b) => b.rank - a.rank)
      .map(({ product }) => product);
  };
  const strict = run(false);
  // Gõ dấu sai chỗ thì tìm lại không xét dấu.
  return strict.length ? strict : run(true);
}

export type Suggestions = { terms: string[]; brands: string[]; products: Product[] };

/** Gợi ý khi đang gõ: từ khóa, thương hiệu và ba món khớp nhất. */
export function suggest(products: Product[], brands: string[], query: string): Suggestions {
  const found = searchProducts(products, query);
  const phrase = slugOf(query);
  if (!found.length) return { terms: [], brands: [], products: [] };
  const typed = lower(query.trim());
  const longer = [...found.map((p) => p.kind), ...found.map((p) => p.name)].find(
    (text) => `-${slugOf(text)}`.includes(`-${phrase}`) && slugOf(text) !== phrase,
  );
  return {
    terms: longer ? [typed, lower(longer)] : [typed],
    brands: brands.filter((brand) => `-${slugOf(brand)}`.includes(`-${phrase}`)).slice(0, 2),
    products: found.slice(0, 3),
  };
}

export type Group = { value: string; label: string; count: number };

/** Các nút chuyển nhóm trên danh sách, theo thứ tự gặp trong `products`. */
export function groupsOf(products: Product[], nameOf: (product: Product) => string): Group[] {
  const counts = new Map<string, number>();
  for (const product of products) counts.set(nameOf(product), (counts.get(nameOf(product)) ?? 0) + 1);
  return [...counts].map(([label, count]) => ({ value: slugOf(label), label, count }));
}

export const byGroup = groupName;
export const byKind = (product: Product) => product.kind;
export const byDepartment = (product: Product) => sectionOf(product.department).name;
