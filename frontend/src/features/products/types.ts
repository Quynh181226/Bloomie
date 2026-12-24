export type Industry = 'fashion' | 'cosmetic' | 'accessory';

export const INDUSTRY_NAMES: Record<Industry, string> = {
  fashion: 'Thời trang',
  cosmetic: 'Mỹ phẩm',
  accessory: 'Phụ kiện',
};

/** % hoa hồng tính từ ngày `from` (yyyy-mm-dd). Đơn trước ngày đó giữ mức cũ (BR-11). */
export type Rate = { from: string; rate: number };

export type Category = {
  id: string;
  name: string;
  industry: Industry;
  rates: Rate[];
  /** Nhóm đã có sản phẩm chỉ được ẩn, không xóa (FR-PRD-01). */
  hidden: boolean;
  /** Hình minh họa tạm, thay bằng ảnh sản phẩm thật khi có chỗ tải ảnh lên. */
  picture?: string;
};

export type Brand = { id: string; name: string };

/** Thời trang và phụ kiện có size, màu. Mỹ phẩm chỉ có dung tích (BR-01, BR-02). */
export type VariantOptions = { size?: string; color?: string; volume?: string };

export type Variant = VariantOptions & { sku: string; barcode: string; price: number };

/** Dòng đang gõ ở màn thêm sản phẩm. Giá null là theo giá bán mặc định. */
export type VariantDraft = VariantOptions & { barcode: string; price: number | null };

export type Product = {
  id: string;
  name: string;
  categoryId: string;
  brandId: string | null;
  variants: Variant[];
  /** Tồn khả dụng theo từng nơi, server tính. */
  available: Record<string, number>;
  minStock: number;
  hidden: boolean;
};

export type Catalog = { products: Product[]; categories: Category[]; brands: Brand[] };

export type ProductInput = Pick<Product, 'name' | 'categoryId' | 'brandId' | 'variants'>;

/** usedBy null: trùng ngay trong bảng biến thể đang nhập. */
export type BarcodeConflict = { barcode: string; usedBy: string | null };

/**
 * Việc các màn Hàng hóa cần từ server. Server từ chối thì các hàm này ném ApiError, xem `reasonOf`.
 */
export type CatalogService = {
  load(): Promise<Catalog>;
  /** Trả về mã vạch bị trùng, null là đã lưu. */
  addProduct(input: ProductInput): Promise<BarcodeConflict | null>;
  /** Bỏ trống price là giữ giá cũ. Có price thì áp cho mọi biến thể, server ghi nhật ký (FR-PRD-05). */
  updateProduct(id: string, change: { categoryId: string; minStock: number; price?: number }): Promise<void>;
  setProductHidden(id: string, hidden: boolean): Promise<void>;
  /** Bỏ trống rate là lấy mức mặc định của ngành. Chỉ Chủ được gửi rate (D-070). */
  addCategory(input: { name: string; industry: Industry; rate?: Rate }): Promise<void>;
  updateCategory(id: string, change: { name: string; rate?: Rate }): Promise<void>;
  setCategoryHidden(id: string, hidden: boolean): Promise<void>;
  addBrand(name: string): Promise<void>;
};
