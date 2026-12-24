import type { Department } from './types.ts';

export type Group = { slug: string; name: string; /** Nhãn của lựa chọn Tất cả trong nhóm. */ all: string; kinds: string[] };
export type Section = { slug: Department; name: string; groups: Group[]; /** Hai món hiện trong menu và ở trang chủ. */ picks: [string, string] };

/** Ba ngành hàng trên website. Địa chỉ là /{ngành}/{nhóm}, ví dụ /fashion/tops. */
export const SECTIONS: Section[] = [
  {
    slug: 'fashion',
    name: 'Thời trang',
    picks: ['blazer-mot-cuc', 'dam-hai-day-satin'],
    groups: [
      { slug: 'tops', name: 'Áo', all: 'Tất cả áo', kinds: ['Áo sơ mi', 'Áo thun', 'Áo kiểu', 'Áo len và cardigan', 'Áo khoác và blazer'] },
      { slug: 'bottoms', name: 'Quần', all: 'Tất cả quần', kinds: ['Quần jeans', 'Quần ống suông', 'Quần short'] },
      { slug: 'dresses', name: 'Váy và đầm', all: 'Tất cả váy và đầm', kinds: ['Đầm', 'Chân váy'] },
    ],
  },
  {
    slug: 'accessories',
    name: 'Phụ kiện',
    picks: ['tui-deo-cheo-ban-nguyet', 'kinh-mat-gong-bau'],
    groups: [
      { slug: 'bags', name: 'Túi và ví', all: 'Tất cả túi và ví', kinds: ['Túi xách', 'Túi đeo chéo', 'Túi tote', 'Ví'] },
      { slug: 'shoes', name: 'Giày dép', all: 'Tất cả giày dép', kinds: ['Giày cao gót', 'Sneaker', 'Giày búp bê', 'Sandal'] },
      { slug: 'jewelry', name: 'Trang sức', all: 'Tất cả trang sức', kinds: ['Bông tai', 'Dây chuyền', 'Vòng tay', 'Nhẫn'] },
      { slug: 'hats-eyewear-scarves', name: 'Mũ, kính, khăn', all: 'Tất cả mũ, kính, khăn', kinds: ['Mũ', 'Kính mát', 'Khăn', 'Thắt lưng', 'Đồng hồ', 'Phụ kiện tóc'] },
    ],
  },
  {
    slug: 'beauty',
    name: 'Mỹ phẩm',
    picks: ['son-li', 'serum-vitamin-c'],
    groups: [
      { slug: 'makeup', name: 'Trang điểm', all: 'Tất cả đồ trang điểm', kinds: ['Son môi', 'Phấn nước', 'Má hồng', 'Mắt và mi', 'Sơn móng tay', 'Cọ trang điểm'] },
      { slug: 'skincare', name: 'Chăm sóc da', all: 'Tất cả đồ chăm sóc da', kinds: ['Sữa rửa mặt', 'Nước hoa hồng', 'Serum', 'Kem dưỡng', 'Chống nắng', 'Mặt nạ'] },
      { slug: 'hair-body', name: 'Tóc và cơ thể', all: 'Tất cả', kinds: ['Dầu gội', 'Sữa tắm', 'Dưỡng thể'] },
      { slug: 'fragrance', name: 'Nước hoa', all: 'Tất cả nước hoa', kinds: ['Nước hoa nữ', 'Nước hoa dùng chung'] },
    ],
  },
];

export const sectionOf = (slug: Department) => SECTIONS.find((section) => section.slug === slug)!;
