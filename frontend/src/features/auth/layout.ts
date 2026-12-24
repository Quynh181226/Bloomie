/** Số đo màn đăng nhập theo cỡ màn. Lấy từ bản đã chốt (D-060, Figma W-00 và M-00). */
export type AuthLayout = ReturnType<typeof authLayout>;

export function awningHeight(w: number, h: number) {
  if (w > 820) return Math.round(Math.max(h < 660 ? 72 : 96, Math.min(w * 0.1, h * 0.165, 176)));
  if (w > 560) return h < 900 ? 92 : 112;
  return h < 700 ? 62 : 84;
}

/**
 * @param topInset phần tai thỏ hoặc thanh trạng thái, mái hiên kéo dài thêm để che
 * @param formHeight chiều cao thật của ô nhập, để cánh hoa trên điện thoại không chạm chữ
 */
export function authLayout(w: number, h: number, topInset = 0, formHeight = 0) {
  const wide = w > 820;
  const phone = w <= 560;
  const big = w >= 1680 && h >= 940;
  const low = h <= 780;
  const veryLow = wide && h <= 660;
  const shortPhone = phone && h <= 700;

  const pick = <T>(v: { base: T; big?: T; low?: T; veryLow?: T; phone?: T; shortPhone?: T }): T => {
    if (shortPhone && v.shortPhone !== undefined) return v.shortPhone;
    if (phone && v.phone !== undefined) return v.phone;
    if (veryLow && v.veryLow !== undefined) return v.veryLow;
    if (low && !phone && v.low !== undefined) return v.low;
    if (big && v.big !== undefined) return v.big;
    return v.base;
  };

  const awning = awningHeight(w, h) + topInset;
  const signScale = pick({ base: 1, big: 1.22, low: 0.8, veryLow: 0.6, phone: 0.72, shortPhone: 0.6 });
  const padX = phone ? 22 : w <= 960 && wide ? 18 : w <= 1100 ? 28 : 48;
  const padBottom = wide ? (low ? 12 : 18) : phone ? h * 0.044 : h * 0.08;

  // Phần màn hình dành cho ô nhập khi xếp dọc.
  const reserved = Math.max(shortPhone ? 340 : phone ? 408 : 446, formHeight) + padBottom;

  const wing = wide
    ? (() => {
        const height = Math.min(h * 0.98 - awning * 0.45, w * 0.54);
        return {
          height,
          left: w * (w <= 1100 ? -0.16 : -0.095),
          top: h / 2 + awning * 0.24 - height / 2,
        };
      })()
    : {
        height: Math.max(0, Math.min(h * 0.44, h - reserved - awning * 0.5 - 6)),
        left: w * (phone ? -0.2 : -0.12),
        top: awning * 0.5,
      };

  const mark = wide
    ? { width: w * 1.26, left: w * -0.05, leftSwapped: w * -0.37, bottom: w * -0.175 }
    : phone
      ? { width: w * 2.4, left: w * -0.8, leftSwapped: w * -0.8, bottom: w * -0.3 }
      : { width: w * 1.7, left: w * -0.56, leftSwapped: w * -0.56, bottom: w * -0.2 };

  const column = wide
    ? w <= 1100
      ? { left: w * 0.5, leftSwapped: 0, width: w * 0.5 }
      : { left: w * 0.53, leftSwapped: w * 0.03, width: w * 0.44 }
    : { left: 0, leftSwapped: 0, width: w };

  return {
    width: w,
    height: h,
    wide,
    phone,
    awning,
    signScale,
    signGapTop: pick({ base: 26, low: 18, veryLow: 12, phone: 20, shortPhone: 14 }),
    padX,
    padBottom,
    reserved,
    wing,
    mark,
    column,
    petalUnit: wide ? w / 1440 : phone ? w / 620 : w / 900,
    form: {
      maxWidth: big ? 500 : 430,
      gap: pick({ base: 18, big: 22, low: 13, veryLow: 8, phone: 14, shortPhone: 10 }),
      title: pick({ base: 32, big: 38, low: 28, veryLow: 23, phone: 26, shortPhone: 23 }),
      subtitle: pick({ base: 16, big: 18, veryLow: 0, phone: 15, shortPhone: 0 }),
      field: pick({ base: 56, big: 62, low: 50, veryLow: 44, phone: 52, shortPhone: 46 }),
      fieldFont: pick({ base: 16.5, big: 18 }),
      button: pick({ base: 60, big: 66, low: 56, veryLow: 50, phone: 56, shortPhone: 52 }),
      buttonFont: pick({ base: 18, big: 20, phone: 17 }),
      buttonMin: phone ? 164 : wide && w <= 960 ? 136 : wide && w <= 1240 ? 148 : big ? 216 : 196,
      buttonPad: phone || (wide && w <= 1240) ? 20 : 26,
    },
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Mái hiên thẳng, mép sò. Số sọc luôn lẻ và vừa bề ngang nên không có sọc bị cắt nửa. */
export function awningStripes(width: number, height: number) {
  let n = Math.max(5, Math.round(width / (width < 600 ? 46 : 74)));
  if (n % 2 === 0) n += 1;
  const w = width / n;
  const v = height * 0.6;
  return Array.from({ length: n }, (_, k) => {
    const x0 = k * w;
    const x1 = x0 + w;
    return {
      dark: k % 2 === 0,
      x: r1(x0),
      width: r1(w + 0.5),
      bodyHeight: r1(v + 1),
      scallop: `M${r1(x0)} ${r1(v)}H${r1(x1)}V${r1(height - w * 0.4)}C${r1(x1)} ${r1(height + w * 0.13)} ${r1(x0)} ${r1(height + w * 0.13)} ${r1(x0)} ${r1(height - w * 0.4)}Z`,
    };
  });
}
