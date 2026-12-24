import { Text, type TextProps } from 'react-native';

/** Chữ mặc định của app: Be Vietnam Pro, màu mực. Đổi cỡ, độ đậm, màu bằng className. */
export function Txt({ className = '', ...props }: TextProps & { className?: string }) {
  const font = /\bfont-(sans|medium|semibold|bold)\b/.test(className) ? '' : 'font-sans';
  const color = /\btext-(main|main-ink|muted|danger|white|steel|amber|ink|main-edge|success-ink)\b/.test(className)
    ? ''
    : 'text-ink';
  return <Text className={`${font} ${color} ${className}`} {...props} />;
}
