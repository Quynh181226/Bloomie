import type { Color } from './types.ts';

/** Mã màu theo tên màu ở Hàng hóa. `family` là nhóm trong bộ lọc, ví dụ Be và Kem cùng nhóm be. */
const COLORS: Record<string, [hex: string, family?: string]> = {
  Trắng: ['#FFFFFF', 'trang'],
  'Trắng ngà': ['#E4E6EE', 'trang'],
  Be: ['#E9D8C2', 'be'],
  Kem: ['#F2D9BC', 'be'],
  'Vàng cói': ['#E9C9A0', 'be'],
  'Nâu nhạt': ['#E3BF97', 'be'],
  'Be đậm': ['#C8B8A6', 'be'],
  Hồng: ['#F9DEDE', 'hong'],
  'Hồng đậm': ['#F0AFC6', 'hong'],
  'Hồng đất': ['#C98F7A', 'hong'],
  'Xanh dương': ['#8FBFE3', 'xanh'],
  'Xanh jeans': ['#7F9CC0', 'xanh'],
  'Xanh than': ['#5E6684', 'xanh'],
  'Đỏ gạch': ['#B5525C', 'do'],
  Đỏ: ['#B5525C', 'do'],
  Đen: ['#373F44', 'den'],
  Xám: ['#8C97A8'],
  'Xanh rêu': ['#9DB8A5'],
  Tím: ['#C9B6DD'],
  Nude: ['#D9A58A'],
  Nâu: ['#B98B66'],
  Vàng: ['#D9B26A'],
  Bạc: ['#C9CDD6'],
  // Mỹ phẩm
  '01 Hồng đất': ['#C97B7B', 'hong'],
  '02 Đỏ gạch': ['#B5525C', 'do'],
  '03 Cam cháy': ['#E08E6D'],
  '04 Nâu': ['#8A5545'],
  '05 Hồng đào': ['#E79AAE', 'hong'],
  '06 Tím nhạt': ['#C9B6DD'],
  '21 Sáng': ['#F6E0CF'],
  '23 Tự nhiên': ['#EFCFB4'],
};

/** Ô dung tích ghi "30 ml", "1.2 g" là lượng, còn lại là tên màu. */
export const isColor = (text: string) => !/^\d+([.,]\d+)?\s*(ml|l|g|gr|gram|kg|oz|miếng|viên|cái|gói)(?![\p{L}])/iu.test(text);

/** Màu cửa hàng tự đặt tên mà chưa có mã thì hiện chấm xám. */
export function colorOf(name: string): Color {
  const [hex, family] = COLORS[name] ?? ['#C9CDD6'];
  return { name, hex, ...(family && { family }) };
}
