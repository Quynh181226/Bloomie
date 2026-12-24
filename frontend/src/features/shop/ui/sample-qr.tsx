import Svg, { Path, Rect } from 'react-native-svg';

const N = 25;
/** Ba ô vuông lớn ở góc của mã QR. */
const corner = (x: number, y: number) =>
  [[0, 0], [N - 7, 0], [0, N - 7]].some(([cx, cy]) => {
    const dx = x - cx;
    const dy = y - cy;
    if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return false;
    const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
    return ring !== 2;
  });
const nearCorner = (x: number, y: number) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);

/** Hình MẪU trông giống mã QR, quét không ra gì. Có API ngân hàng thì thay bằng mã VietQR thật. */
export function SampleQr({ size }: { size: number }) {
  let d = '';
  let seed = 7;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      if (nearCorner(x, y) ? corner(x, y) : seed % 100 < 48) d += `M${x} ${y}h1v1h-1z`;
    }
  return (
    <Svg width={size} height={size} viewBox={`-2 -2 ${N + 4} ${N + 4}`} role="img" aria-label="Mã QR mẫu, không quét được">
      <Rect x={-2} y={-2} width={N + 4} height={N + 4} fill="#FFFFFF" />
      <Path d={d} fill="#373F44" />
    </Svg>
  );
}
