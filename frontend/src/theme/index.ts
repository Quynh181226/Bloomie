import tokens from './tokens.json';

/** Màu và bo góc dùng khi không viết được bằng className (hình SVG, giá trị tính theo màn). */
export const colors = tokens.colors;

export const fonts = {
  regular: 'BeVietnamPro_400Regular',
  medium: 'BeVietnamPro_500Medium',
  semibold: 'BeVietnamPro_600SemiBold',
  bold: 'BeVietnamPro_700Bold',
} as const;
