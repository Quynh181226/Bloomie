import type { Review } from '../features/shop/types.ts';

/** ĐÁNH GIÁ GIẢ, thêm cho đủ số lượng Figma ghi. Có API đánh giá thì bỏ file này. */
const NAMES = ['Thanh Hà', 'Minh Thư', 'Phương Linh', 'Diệu Hiền', 'Quỳnh Anh', 'Hải Yến', 'Khánh Vân', 'Tú Uyên', 'Lan Hương', 'Bích Ngọc', 'Hoài An', 'Thùy Dương', 'Cẩm Tú'];
const TEXTS: Record<number, string[]> = {
  5: ['Hàng giống hình, đóng gói cẩn thận.', 'Dùng hai tuần vẫn như mới.', 'Giao đúng hẹn, sẽ mua lại.', 'Mua tặng mẹ, mẹ rất thích.', 'Chất lượng tốt so với giá.', 'Lần thứ hai mua, vẫn ưng.', 'Cửa hàng tư vấn nhiệt tình.'],
  4: ['Hàng đẹp, giao chậm hơn dự kiến một ngày.', 'Ổn trong tầm giá.', 'Đúng mô tả, hộp hơi móp một góc.', 'Dùng được, màu ngoài đời nhạt hơn hình một chút.'],
  3: ['Tạm được, chưa thật sự hợp với mình.', 'Hàng ổn nhưng giao hơi lâu.'],
};

const ddmmyyyy = (date: Date) => [date.getDate(), date.getMonth() + 1].map((n) => String(n).padStart(2, '0')).join('/') + `/${date.getFullYear()}`;

/** `stars` là số đánh giá 5, 4, 3 sao cần có. Bài thêm vào có ngày cũ hơn các bài đã viết. */
export function fillReviews(written: Review[], stars: number[], photos: number, variants: string[]): Review[] {
  const todo = stars.map((count, i) => count - written.filter((r) => r.stars === 5 - i).length);
  const added: Review[] = [];
  const date = new Date(2026, 11, 7);
  while (todo.some((n) => n > 0)) {
    // Lấy lần lượt từng mức sao để danh sách không dồn một mức ở cuối.
    for (let i = 0; i < todo.length; i++) {
      if (todo[i] <= 0) continue;
      todo[i]--;
      const n = added.length;
      const level = 5 - i;
      added.push({
        name: NAMES[n % NAMES.length],
        date: ddmmyyyy(date),
        stars: level,
        variant: variants[n % variants.length],
        text: TEXTS[level][n % TEXTS[level].length],
        photo: n < photos,
      });
      date.setDate(date.getDate() - 2);
    }
  }
  return [...written, ...added];
}
