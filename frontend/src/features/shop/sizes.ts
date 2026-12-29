import type { Product } from './types.ts';

/** Bảng size mẫu theo nhóm hàng, số đo theo Figma S-42. */
export const SIZE_CHARTS: Record<string, { title: string; columns: { name: string; desktopOnly?: boolean }[]; rows: Record<string, number[]> }> = {
  tops: {
    title: 'Bảng size áo',
    columns: [{ name: 'Ngực' }, { name: 'Eo' }, { name: 'Vai', desktopOnly: true }, { name: 'Dài áo' }],
    rows: { XS: [80, 64, 35, 64], S: [84, 68, 36, 66], M: [88, 72, 37, 68], L: [92, 76, 38, 70], XL: [96, 80, 39, 72] },
  },
  bottoms: {
    title: 'Bảng size quần và chân váy',
    columns: [{ name: 'Eo' }, { name: 'Mông' }, { name: 'Dài quần' }],
    rows: { XS: [60, 84, 94], S: [64, 88, 96], M: [68, 92, 98], L: [72, 96, 100], XL: [76, 100, 102] },
  },
  dresses: {
    title: 'Bảng size đầm',
    columns: [{ name: 'Ngực' }, { name: 'Eo' }, { name: 'Mông' }],
    rows: { XS: [80, 64, 84], S: [84, 68, 88], M: [88, 72, 92], L: [92, 76, 96], XL: [96, 80, 100] },
  },
};
/** Chân váy nằm trong nhóm Váy và đầm nhưng đo như quần. */
export const sizeChartOf = ({ group, kind }: Pick<Product, 'group' | 'kind'>) =>
  (kind === 'Chân váy' ? SIZE_CHARTS.bottoms : SIZE_CHARTS[group]) as (typeof SIZE_CHARTS)[string] | undefined;

/** Chiều dài bàn chân (cm) của từng size giày. */
export const SHOE_LENGTHS: [size: string, length: number][] = [['35', 22.5], ['36', 23], ['37', 23.5], ['38', 24], ['39', 24.5]];
