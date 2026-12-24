import { variantOf } from '../features/shop/rules.ts';
import { SECTIONS } from '../features/shop/sections.ts';
import type { Color, Product, Review } from '../features/shop/types.ts';
import { slugOf } from '../lib/slug.ts';

/**
 * DỮ LIỆU GIẢ cho website: 102 sản phẩm của 10 thương hiệu, tồn ở kho tổng.
 * Tên, giá, màu của 43 món đầu theo Figma. Có API hàng hóa cho website thì bỏ file này.
 */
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
  Đen: ['#373F44', 'den'],
  Xám: ['#8C97A8'],
  'Xanh rêu': ['#9DB8A5'],
  Tím: ['#C9B6DD'],
  Nude: ['#D9A58A'],
  Nâu: ['#B98B66'],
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

const TINTS = { g: '#ECEEF3', p: '#F5DCE0', c: '#F5F0E6', m: '#EAF1ED', r: '#F4E4EB' };

// tên | nhãn | loại | giá (nghìn) hoặc giá/giá cũ | hình | nền | màu | size hoặc dung tích | chất liệu hoặc "da; công dụng" | cờ
const ROWS = `
Áo sơ mi Linen|Bloomie Studio|Áo sơ mi|349|shirt|g|Trắng,Be|S,M,L|Linen
Đầm hai dây satin|Bloomie Studio|Đầm|529|satinDress|p|Đỏ gạch,Đen|S,M,L|Satin|mới
Áo thun cotton|Bloomie Studio|Áo thun|189|tshirt|c|Hồng,Trắng,Xám|S,M,L|Cotton|mới
Quần ống suông|Bloomie Studio|Quần ống suông|399|trousers|m|Be đậm,Đen|S,M,L|Polyester|hết
Blazer một cúc|Bloomie Studio|Áo khoác và blazer|799|blazer|p|Xám,Be|S,M,L|Polyester
Váy hoa midi|Bloomie Studio|Đầm|459|floralDress|g|Hồng,Trắng ngà|S,M,L|Voan
Quần jeans ống đứng|Bloomie Studio|Quần jeans|459|jeans|c|Xanh jeans,Đen|S,M,L|Cotton
Áo khoác dáng dài|Bloomie Studio|Áo khoác và blazer|790/990|trenchCoat|g|Nâu nhạt|S,M,L|Kaki
Chân váy xếp ly|Bloomie Studio|Chân váy|369|pleatedSkirt|m|Tím,Be|S,M,L|Polyester
Áo kiểu tay phồng|Bloomie Studio|Áo kiểu|329|blouse|r|Kem,Trắng ngà|S,M,L|Cotton|mới
Đầm sơ mi thắt eo|Linen Nhà|Đầm|549|shirtDress|c|Trắng ngà,Trắng|S,M,L|Linen
Quần short linen|Linen Nhà|Quần short|199/259|shorts|r|Be,Xanh rêu|S,M,L|Linen
Cardigan len mỏng|Linen Nhà|Áo len và cardigan|429|cardigan|c|Xanh rêu,Be|S,M,L|Len
Chân váy chữ A|Bloomie Studio|Chân váy|299|aSkirt|g|Nâu,Đen|S,M,L|Kaki
Áo sơ mi kẻ sọc|Bloomie Studio|Áo sơ mi|329|shirt|c|Xanh dương|XS,S,M,L|Cotton
Áo sơ mi tay lỡ|Bloomie Studio|Áo sơ mi|299|shirt|m|Hồng,Xanh dương|S,M,L|Cotton
Áo sơ mi cổ trụ|Linen Nhà|Áo sơ mi|389|shirt|r|Xanh rêu,Xanh jeans|S,M,L,XL|Linen
Áo thun cổ tim|Bloomie Studio|Áo thun|179|tshirt|g|Đen,Xanh than|S,M,L,XL|Cotton
Áo thun tay dài|Bloomie Studio|Áo thun|219|tshirt|p|Xám,Đen|S,M,L|Cotton
Áo kiểu cổ nơ|Bloomie Studio|Áo kiểu|359|blouse|m|Hồng đậm,Tím|XS,S,M|Voan
Áo len cổ tròn|Bloomie Studio|Áo len và cardigan|399|cardigan|g|Đỏ gạch,Xanh than|S,M,L|Len
Blazer linen|Linen Nhà|Áo khoác và blazer|749|blazer|c|Xanh rêu,Be|S,M,L|Linen
Quần jeans ống rộng|Bloomie Studio|Quần jeans|489|jeans|p|Xanh than,Xanh jeans|XS,S,M,L|Cotton
Quần short jeans|Bloomie Studio|Quần short|329|shorts|g|Xanh jeans,Đen|S,M,L|Cotton
Quần linen ống suông|Linen Nhà|Quần ống suông|429|trousers|c|Trắng ngà,Xanh rêu|S,M,L,XL|Linen
Đầm linen cổ vuông|Linen Nhà|Đầm|529|shirtDress|m|Hồng đất,Kem|S,M,L|Linen
Đầm len ôm|Bloomie Studio|Đầm|499|satinDress|c|Xám,Đen|S,M,L|Len
Chân váy satin|Bloomie Studio|Chân váy|349|aSkirt|p|Hồng đậm,Đen|S,M,L|Satin
Chân váy bút chì|Bloomie Studio|Chân váy|319|aSkirt|c|Đen,Xám|S,M,L,XL|Polyester
Túi đeo chéo bán nguyệt|Nhà Mây|Túi đeo chéo|459|halfMoonBag|p|Xanh rêu,Kem,Đen
Bông tai giọt nước|Ánh Bạc|Bông tai|159|earrings|r|Xanh dương,Hồng
Giày cao gót 5 cm|Bước Nhẹ|Giày cao gót|590|heels|r|Nude,Đen|35,36,37,38,39
Mũ cói rộng vành|Nắng Vàng|Mũ|219|strawHat|g|Vàng cói
Túi xách nắp gập|Nhà Mây|Túi xách|689|handbag|c|Đỏ gạch,Đen|||mới
Dây chuyền mặt đá|Ánh Bạc|Dây chuyền|229|necklace|g|Đỏ gạch,Xanh rêu
Kính mát gọng bầu|Nắng Vàng|Kính mát|279|sunglasses|c|Nâu,Đen
Sneaker đế bằng|Bước Nhẹ|Sneaker|650|sneakers|c|Xanh dương,Hồng|35,36,37,38,39||mới
Ví gập nhỏ|Nhà Mây|Ví|289|wallet|m|Hồng đậm,Xám
Khăn lụa họa tiết|Bloomie Studio|Khăn|189|scarf|p|Xanh dương,Đỏ gạch
Đồng hồ dây da|Nắng Vàng|Đồng hồ|890|watch|m|Nâu,Đen
Sandal quai ngang|Bước Nhẹ|Sandal|380|sandals|m|Nâu,Trắng|35,36,37,38,39
Túi tote canvas|Nhà Mây|Túi tote|249|tote|g|Nâu nhạt,Trắng
Giày búp bê|Bước Nhẹ|Giày búp bê|336/420|ballet|p|Xanh than,Đỏ gạch|35,36,37,38,39
Túi xách hình thang|Nhà Mây|Túi xách|749|handbag|m|Xanh than,Kem
Túi xách da mềm|Nhà Mây|Túi xách|890|handbag|g|Nâu,Đen
Túi xách mini|Nhà Mây|Túi xách|559|handbag|r|Hồng đậm,Xám
Túi hộp đeo chéo|Nhà Mây|Túi đeo chéo|429|halfMoonBag|c|Đỏ gạch,Đen
Túi đeo chéo dây xích|Nhà Mây|Túi đeo chéo|519|halfMoonBag|g|Tím,Kem
Túi tote da|Nhà Mây|Túi tote|799|tote|c|Nâu,Đen
Túi tote vải dệt|Nhà Mây|Túi tote|329|tote|m|Xanh rêu,Be
Ví dài|Nhà Mây|Ví|359|wallet|c|Đỏ gạch,Xanh than
Giày cao gót 7 cm|Bước Nhẹ|Giày cao gót|690|heels|g|Đen,Đỏ gạch|35,36,37,38
Giày cao gót quai mảnh|Bước Nhẹ|Giày cao gót|650|heels|c|Nâu nhạt,Đen|35,36,37,38
Sneaker đế cao|Bước Nhẹ|Sneaker|720|sneakers|p|Hồng đậm,Xám|35,36,37,38,39
Sneaker vải|Bước Nhẹ|Sneaker|480|sneakers|g|Xanh rêu,Đen|36,37,38,39
Giày búp bê nơ|Bước Nhẹ|Giày búp bê|450|ballet|c|Hồng đậm,Đen|35,36,37,38,39
Sandal đế xuồng|Bước Nhẹ|Sandal|460|sandals|p|Xanh than,Nâu|35,36,37,38
Bông tai tròn nhỏ|Ánh Bạc|Bông tai|129|earrings|g|Trắng ngà
Bông tai ngọc trai|Ánh Bạc|Bông tai|189|earrings|c|Kem
Bông tai dáng dài|Ánh Bạc|Bông tai|199|earrings|m|Tím,Xanh rêu
Bông tai hình hoa|Ánh Bạc|Bông tai|149|earrings|p|Hồng đậm
Dây chuyền mặt tròn|Ánh Bạc|Dây chuyền|249|necklace|c|Xanh dương,Đen
Dây chuyền ngọc trai|Ánh Bạc|Dây chuyền|329|necklace|p|Kem
Dây chuyền mảnh|Ánh Bạc|Dây chuyền|199|necklace|m|Tím
Vòng tay mảnh|Ánh Bạc|Vòng tay|179|bracelet|g
Vòng tay charm|Ánh Bạc|Vòng tay|259|bracelet|p
Vòng tay hạt|Ánh Bạc|Vòng tay|149|bracelet|c
Nhẫn trơn|Ánh Bạc|Nhẫn|139|ring|m
Nhẫn đính đá|Ánh Bạc|Nhẫn|199|ring|r
Mũ cói vành nhỏ|Nắng Vàng|Mũ|189|strawHat|p|Nâu nhạt
Kính mát gọng vuông|Nắng Vàng|Kính mát|299|sunglasses|g|Đen,Nâu
Kẹp tóc càng cua|Nắng Vàng|Phụ kiện tóc|59|hairClip|r|Nâu
Thắt lưng da|Bloomie Studio|Thắt lưng|259|belt|g|Nâu
Son lì|Hạ Cosmetics|Son môi|199|lipstick|p|01 Hồng đất,02 Đỏ gạch,03 Cam cháy,04 Nâu
Serum vitamin C|Mộc Skin|Serum|390|serum|c||30 ml,50 ml|Da dầu,Da hỗn hợp;Làm sáng|mới
Phấn nước mịn nhẹ|Hạ Cosmetics|Phấn nước|349|cushion|g|21 Sáng,23 Tự nhiên
Kem chống nắng|Mộc Skin|Chống nắng|289|sunscreen|c|||Da hỗn hợp,Da nhạy cảm;Chống nắng
Nước hoa Sương Sớm|Dạ Hương|Nước hoa nữ|690|perfume|p|||mới
Má hồng dạng nén|Hạ Cosmetics|Má hồng|189|blush|r|05 Hồng đào,03 Cam cháy
Dầu gội thảo mộc|Cỏ Thơm|Dầu gội|219|shampoo|c
Nước hoa hồng|Mộc Skin|Nước hoa hồng|259|toner|m|||Da dầu,Da nhạy cảm;Dưỡng ẩm
Mascara cong mi|Hạ Cosmetics|Mắt và mi|179|mascara|c|Đen
Kem dưỡng ẩm|Mộc Skin|Kem dưỡng|320|cream|r|||Da khô,Da nhạy cảm;Dưỡng ẩm
Bộ cọ trang điểm|Hạ Cosmetics|Cọ trang điểm|259|brushes|g|Hồng đất
Sữa dưỡng thể|Cỏ Thơm|Dưỡng thể|239|bodyLotion|g
Sữa rửa mặt dịu nhẹ|Mộc Skin|Sữa rửa mặt|189|cleanser|g|||Da khô,Da nhạy cảm;Làm sạch
Mặt nạ giấy, hộp 5 miếng|Mộc Skin|Mặt nạ|99/125|sheetMask|p|||Da dầu,Da nhạy cảm;Làm sáng
Sơn móng tay|Hạ Cosmetics|Sơn móng tay|55/69|nailPolish|m|03 Cam cháy,02 Đỏ gạch,06 Tím nhạt
Son bóng|Hạ Cosmetics|Son môi|179|lipstick|c|05 Hồng đào,03 Cam cháy
Son dưỡng có màu|Hạ Cosmetics|Son môi|149|lipstick|g|01 Hồng đất,05 Hồng đào
Má hồng dạng kem|Hạ Cosmetics|Má hồng|169|blush|c|03 Cam cháy,05 Hồng đào
Sữa rửa mặt tạo bọt|Mộc Skin|Sữa rửa mặt|169|cleanser|c|||Da dầu,Da hỗn hợp;Làm sạch
Nước cân bằng da dầu|Mộc Skin|Nước hoa hồng|239|toner|c|||Da dầu,Da hỗn hợp;Làm sạch
Serum cấp ẩm|Mộc Skin|Serum|420|serum|g|||Da khô,Da hỗn hợp;Dưỡng ẩm
Kem dưỡng ban đêm|Mộc Skin|Kem dưỡng|380|cream|p|||Da khô;Dưỡng ẩm
Sữa chống nắng|Mộc Skin|Chống nắng|259|sunscreen|m|||Da dầu,Da hỗn hợp;Chống nắng
Dầu gội bưởi|Cỏ Thơm|Dầu gội|229|shampoo|m
Sữa tắm hoa sen|Cỏ Thơm|Sữa tắm|199|bodyLotion|p
Kem dưỡng tay|Cỏ Thơm|Dưỡng thể|89|bodyLotion|c
Nước hoa Hoa Đêm|Dạ Hương|Nước hoa nữ|720|perfume|r
Nước hoa Vườn Chanh|Dạ Hương|Nước hoa dùng chung|650|perfume|m
Nước hoa Gỗ Mộc|Dạ Hương|Nước hoa dùng chung|750|perfume|c`;

type Detail = Pick<Product, 'description' | 'specs'> &
  Partial<Pick<Product, 'rating' | 'reviewCount' | 'reviews' | 'pairsWith' | 'startColor' | 'expiry'>>;

const review = (name: string, date: string, stars: number, variant: string, text: string): Review => ({ name, date, stars, variant, text });

/** Sáu trang sản phẩm Figma vẽ đủ nội dung. */
const DETAILS: Partial<Record<string, Detail>> = {
  'ao-so-mi-linen': {
    description:
      'Áo sơ mi cổ bẻ, vải linen pha cotton thoáng, đỡ nhăn hơn linen thuần. Dáng suông vừa, dài qua hông, mặc ngoài hoặc sơ vin đều được.',
    specs: [
      ['Chất liệu', '55% linen, 45% cotton'],
      ['Dáng', 'Suông vừa'],
      ['Giặt', 'Giặt máy 30°C, ủi khi còn ẩm'],
      ['Mẫu mặc', 'Size M, cao 1m62, 50 kg'],
      ['Mã hàng', 'ASM-TR'],
    ],
    rating: 4.7,
    reviewCount: 18,
    reviews: [
      review('Hồng Nhung', '20/12/2026', 5, 'Trắng / M', 'Vải mát, không bị lộ. Mình 1m60, 51 kg mặc M vừa.'),
      review('Ngọc Ánh', '18/12/2026', 4, 'Be / S', 'Màu be đúng hình. Tay hơi dài một chút.'),
      review('Thu Trang', '15/12/2026', 5, 'Trắng / L', 'Giao nhanh, đóng gói gọn.'),
    ],
    pairsWith: ['chan-vay-xep-ly', 'quan-jeans-ong-dung', 'tui-deo-cheo-ban-nguyet', 'bong-tai-giot-nuoc'],
  },
  'tui-deo-cheo-ban-nguyet': {
    description:
      'Túi nắp gập dáng bán nguyệt, vừa điện thoại, ví nhỏ, son và chìa khóa. Dây đeo chỉnh được, tháo ra cầm tay.',
    specs: [
      ['Chất liệu', 'Da tổng hợp, lót vải'],
      ['Kích thước', '22 × 15 × 7 cm'],
      ['Dây đeo', '65 – 120 cm'],
      ['Ngăn', '1 ngăn chính, 1 ngăn khóa'],
      ['Bảo quản', 'Lau khăn ẩm, tránh nắng gắt'],
    ],
    rating: 4.9,
    reviewCount: 11,
    reviews: [
      review('Kim Oanh', '19/12/2026', 5, '', 'Đúng mô tả, dùng hằng ngày ổn.'),
      review('Bảo Châu', '12/12/2026', 5, '', 'Hài lòng, sẽ mua thêm.'),
    ],
    pairsWith: ['ao-so-mi-linen', 'chan-vay-xep-ly', 'giay-cao-got-5-cm', 'kinh-mat-gong-bau'],
  },
  'giay-cao-got-5-cm': {
    description: 'Gót vuông 5 cm, mũi nhọn vừa, lót đệm êm cho cả ngày đi làm.',
    specs: [
      ['Chất liệu', 'Da tổng hợp, đế cao su'],
      ['Gót', '5 cm, gót vuông'],
      ['Form', 'Đúng size; chân bè nên tăng 1 size'],
      ['Bảo quản', 'Để nơi khô, lót giấy giữ dáng'],
    ],
    rating: 4.5,
    reviewCount: 9,
    reviews: [
      review('Kim Oanh', '19/12/2026', 5, '', 'Đúng mô tả, dùng hằng ngày ổn.'),
      review('Bảo Châu', '12/12/2026', 4, '', 'Hài lòng, sẽ mua thêm.'),
    ],
    pairsWith: ['dam-so-mi-that-eo', 'blazer-mot-cuc', 'tui-deo-cheo-ban-nguyet', 'bong-tai-giot-nuoc'],
  },
  'quan-ong-suong': {
    description: 'Quần ống suông lưng cao, vải rủ, không cần ủi nhiều. Dài chạm mu bàn chân khi mang giày bệt.',
    specs: [
      ['Chất liệu', 'Polyester pha rayon'],
      ['Dáng', 'Lưng cao, ống suông'],
      ['Giặt', 'Giặt máy 30°C, phơi treo'],
    ],
    rating: 4.8,
    reviewCount: 22,
    reviews: [
      review('Kim Oanh', '19/12/2026', 5, '', 'Đúng mô tả, dùng hằng ngày ổn.'),
      review('Bảo Châu', '12/12/2026', 5, '', 'Hài lòng, sẽ mua thêm.'),
    ],
    pairsWith: ['quan-jeans-ong-dung', 'quan-short-linen', 'chan-vay-xep-ly', 'chan-vay-chu-a'],
  },
  'son-li': {
    description: 'Son lì mịn, lên màu một lượt, giữ màu qua bữa ăn nhẹ. Không mùi.',
    specs: [
      ['Dung tích', '3,5 g'],
      ['Lô đang bán', 'L2608, hạn dùng 08/2028'],
      ['Dùng sau khi mở', '12 tháng'],
      ['Thành phần chính', 'Bơ hạt mỡ, vitamin E'],
      ['Xuất xứ', 'Việt Nam'],
    ],
    expiry: '08/2028',
    startColor: 1,
    rating: 4.6,
    reviewCount: 27,
    reviews: [
      review('Kim Oanh', '19/12/2026', 5, '', 'Đúng mô tả, dùng hằng ngày ổn.'),
      review('Bảo Châu', '12/12/2026', 4, '', 'Hài lòng, sẽ mua thêm.'),
    ],
    pairsWith: ['ma-hong-dang-nen', 'phan-nuoc-min-nhe', 'mascara-cong-mi', 'bo-co-trang-diem'],
  },
  'serum-vitamin-c': {
    description: 'Vitamin C 10%, làm sáng da và mờ thâm sau mụn. Dùng buổi sáng, sau đó thoa chống nắng.',
    specs: [
      ['Hợp với', 'Da dầu, da hỗn hợp'],
      ['Cẩn thận khi', 'Da đang kích ứng: thử ở cổ tay trước'],
      ['Lô đang bán', 'L2611, hạn dùng 03/2027'],
      ['Dùng sau khi mở', '3 tháng'],
      ['Cách dùng', '3 – 4 giọt, sau bước nước hoa hồng'],
      ['Thành phần', 'Aqua, Ascorbic Acid 10%, Glycerin, Panthenol'],
    ],
    expiry: '03/2027',
    rating: 4.4,
    reviewCount: 14,
    reviews: [
      review('Kim Oanh', '19/12/2026', 5, '', 'Đúng mô tả, dùng hằng ngày ổn.'),
      review('Bảo Châu', '12/12/2026', 4, '', 'Hài lòng, sẽ mua thêm.'),
    ],
    pairsWith: ['sua-rua-mat-diu-nhe', 'nuoc-hoa-hong', 'kem-duong-am', 'kem-chong-nang'],
  },
};

/** Một câu tả cho các loại hàng còn lại. */
const ABOUT: Record<string, string> = {
  'Áo sơ mi': 'cổ bẻ, dáng suông vừa, mặc đi làm hay đi chơi đều được',
  'Áo thun': 'vải mềm, co giãn nhẹ, cổ không bai sau khi giặt',
  'Áo kiểu': 'dáng rộng vừa, vải nhẹ, dễ phối với quần và chân váy',
  'Áo len và cardigan': 'len mỏng, mặc một lớp ngày mát hoặc khoác ngoài trong phòng lạnh',
  'Áo khoác và blazer': 'vai mềm, có lót, mặc ngoài áo thun hoặc sơ mi',
  'Quần jeans': 'lưng cao, vải dày vừa, ít phai màu',
  'Quần ống suông': 'lưng cao, ống suông, dài chạm mu bàn chân',
  'Quần short': 'lưng cao, dài trên gối, có túi hai bên',
  Đầm: 'dáng vừa người, có lót, dài qua gối',
  'Chân váy': 'lưng cao, có lót, khóa kéo bên hông',
  'Túi xách': 'dáng đứng, đủ chỗ cho ví, điện thoại và sổ nhỏ',
  'Túi đeo chéo': 'gọn nhẹ, dây chỉnh được, vừa điện thoại và ví nhỏ',
  'Túi tote': 'miệng rộng, đựng vừa laptop 13 inch',
  Ví: 'nhiều ngăn thẻ, có ngăn khóa cho tiền xu',
  'Giày cao gót': 'gót vững, lót đệm êm cho cả ngày đi làm',
  Sneaker: 'đế nhẹ, lót êm, dễ lau sạch',
  'Giày búp bê': 'đế bệt mềm, ôm chân, gấp gọn được',
  Sandal: 'quai mềm, đế chống trượt, đi nhiều không đau',
  'Bông tai': 'nhẹ tai, chốt không gây ngứa',
  'Dây chuyền': 'dây mảnh, dài 40 – 45 cm, chỉnh được',
  'Vòng tay': 'ôm cổ tay, chỉnh được độ rộng',
  Nhẫn: 'viền nhẵn, đeo hằng ngày được',
  Mũ: 'nhẹ, gấp gọn khi đi xa',
  'Kính mát': 'tròng chống tia UV400, kèm hộp cứng',
  Khăn: 'lụa mềm, quàng cổ hoặc buộc túi',
  'Thắt lưng': 'da tổng hợp dày, khóa kim loại không gỉ',
  'Đồng hồ': 'mặt nhỏ, dây da thay được, chống nước nhẹ',
  'Phụ kiện tóc': 'kẹp chắc, không kéo tóc',
  'Son môi': 'mềm môi, lên màu đều, không mùi',
  'Phấn nước': 'che phủ nhẹ, mịn da, kèm lõi thay',
  'Má hồng': 'tán dễ, màu tự nhiên, giữ màu nửa ngày',
  'Mắt và mi': 'cong mi, không lem, rửa sạch bằng nước ấm',
  'Sơn móng tay': 'nhanh khô, bóng, không mùi nồng',
  'Cọ trang điểm': 'lông mềm, không rụng, kèm túi đựng',
  'Sữa rửa mặt': 'làm sạch nhẹ, không khô căng',
  'Nước hoa hồng': 'cân bằng da sau khi rửa mặt, không cồn',
  Serum: 'thấm nhanh, không bết dính',
  'Kem dưỡng': 'giữ ẩm cả ngày, không nhờn',
  'Chống nắng': 'SPF50, không để lại vệt trắng',
  'Mặt nạ': 'cấp nước nhanh, dùng 2 lần mỗi tuần',
  'Dầu gội': 'sạch da đầu, hương thảo mộc nhẹ',
  'Sữa tắm': 'dịu da, hương nhẹ',
  'Dưỡng thể': 'mềm da, thấm nhanh, không nhờn',
  'Nước hoa nữ': 'hương hoa nhẹ, lưu hương 5 – 6 tiếng',
  'Nước hoa dùng chung': 'hương gỗ và cam chanh, lưu hương 5 – 6 tiếng',
};

const place = new Map(SECTIONS.flatMap((s) => s.groups.flatMap((g) => g.kinds.map((kind) => [kind, { department: s.slug, group: g.slug }] as const))));

const split = (text = '') => (text ? text.split(',') : []);

function readRow(row: string): Omit<Product, 'pairsWith'> & { pairsWith?: string[] } {
  const [name, brand, kind, prices, art, tint, colorNames, optionNames, extra, flag] = row.split('|');
  const { department, group } = place.get(kind)!;
  const slug = slugOf(name);
  const [price, was] = prices.split('/').map((n) => Number(n) * 1000);
  // Cột chất liệu của mỹ phẩm ghi loại da và công dụng. Cờ có thể đứng ngay cột này khi không có dữ liệu.
  const flags = [extra, flag];
  const [skin, needs] = extra?.includes(';') ? extra.split(';').map(split) : [undefined, undefined];
  const material = department === 'fashion' ? extra : undefined;
  const colors: Color[] = split(colorNames).map((c) => ({ name: c, hex: COLORS[c][0], family: COLORS[c][1] }));
  const values = split(optionNames);
  const optionLabel = group === 'shoes' ? 'Size giày' : department === 'beauty' ? 'Dung tích' : 'Size';
  const stock: Product['stock'] = {};
  for (const color of colors.length ? colors.map((c) => c.name) : [undefined])
    for (const value of values.length ? values : [undefined]) {
      // Giày size 35 tạm hết, Áo sơ mi Linen Trắng / M còn 2, theo các trạng thái trên Figma.
      const left = flags.includes('hết') || value === '35' ? 0 : slug === 'ao-so-mi-linen' && color === 'Trắng' && value === 'M' ? 2 : 12;
      stock[variantOf(color, value)] = left;
    }
  const beauty = department === 'beauty';
  const expiry = beauty && art !== 'brushes' ? '06/2028' : undefined;
  const code = slug.split('-').map((w) => w[0]).join('').toUpperCase();
  const specs: Product['specs'] = beauty
    ? [
        ...(skin ? [['Hợp với', skin.join(', ').replace(/, D/g, ', d')] as [string, string]] : []),
        ...(expiry ? ([['Lô đang bán', `L2606, hạn dùng ${expiry}`], ['Dùng sau khi mở', '12 tháng']] as [string, string][]) : []),
        ['Xuất xứ', 'Việt Nam'],
      ]
    : [
        ...(material ? ([['Chất liệu', material], ['Giặt', 'Giặt máy 30°C, phơi trong bóng râm']] as [string, string][]) : []),
        ...(material ? [] : ([['Bảo quản', 'Lau khăn mềm, để nơi khô']] as [string, string][])),
        ['Mã hàng', code],
      ];
  return {
    slug, name, brand, department, group, kind, price, was, art, colors, stock, material, skin, needs, expiry, specs,
    isNew: flags.includes('mới'),
    tint: TINTS[tint as keyof typeof TINTS],
    colorLabel: kind === 'Son môi' ? 'Màu son' : 'Màu',
    startColor: 0,
    options: values.length ? { label: optionLabel, values } : undefined,
    reviewCount: 0,
    reviews: [],
    description: `${name}, ${ABOUT[kind]}.`,
    ...DETAILS[slug],
  };
}

const rows = ROWS.trim().split('\n').map(readRow);

/** Hàng gợi ý khi trang chưa khai món phối: cùng ngành, khác loại. */
const suggestFor = (product: (typeof rows)[number]) =>
  rows.filter((p) => p.department === product.department && p.kind !== product.kind && p.group !== product.group).slice(0, 4).map((p) => p.slug);

export const PRODUCTS: Product[] = rows.map((p) => ({ ...p, pairsWith: p.pairsWith ?? suggestFor(p) }));

const NEW_ORDER = ['dam-hai-day-satin', 'tui-xach-nap-gap', 'sneaker-de-bang', 'serum-vitamin-c', 'ao-thun-cotton', 'nuoc-hoa-suong-som', 'ao-kieu-tay-phong'];

/** Các nhóm món cửa hàng chọn để trưng ở trang chủ và giỏ hàng. */
export const FEATURED = {
  window: ['vay-hoa-midi', 'tui-xach-nap-gap', 'nuoc-hoa-suong-som', 'giay-cao-got-5-cm'],
  arrivals: NEW_ORDER,
  sale: ['ao-khoac-dang-dai', 'quan-short-linen', 'giay-bup-be', 'mat-na-giay-hop-5-mieng'],
  outfit: ['ao-so-mi-linen', 'chan-vay-xep-ly', 'tui-deo-cheo-ban-nguyet', 'giay-cao-got-5-cm', 'son-li'],
  skincare: ['sua-rua-mat-diu-nhe', 'nuoc-hoa-hong', 'kem-duong-am', 'kem-chong-nang'],
  cart: ['bong-tai-giot-nuoc', 'khan-lua-hoa-tiet', 'ma-hong-dang-nen', 'tui-tote-canvas'],
};

export const BRANDS: [name: string, sells: string][] = [
  ['Bloomie Studio', 'Quần áo, khăn, thắt lưng'],
  ['Linen Nhà', 'Đồ linen'],
  ['Nhà Mây', 'Túi và ví'],
  ['Bước Nhẹ', 'Giày dép'],
  ['Ánh Bạc', 'Trang sức'],
  ['Nắng Vàng', 'Mũ, kính, đồng hồ, kẹp tóc'],
  ['Mộc Skin', 'Chăm sóc da'],
  ['Hạ Cosmetics', 'Trang điểm'],
  ['Cỏ Thơm', 'Tóc và cơ thể'],
  ['Dạ Hương', 'Nước hoa'],
];

/** Bảng size mẫu theo nhóm hàng. */
export const SIZE_CHARTS: Record<string, { title: string; columns: { name: string; desktopOnly?: boolean }[]; rows: Record<string, number[]> }> = {
  tops: {
    title: 'Bảng size áo',
    columns: [{ name: 'Ngực' }, { name: 'Eo' }, { name: 'Vai', desktopOnly: true }, { name: 'Dài áo' }],
    rows: { XS: [80, 64, 35, 64], S: [84, 68, 36, 66], M: [88, 72, 37, 68], L: [92, 76, 38, 70], XL: [96, 80, 39, 72] },
  },
  bottoms: {
    title: 'Bảng size quần',
    columns: [{ name: 'Eo' }, { name: 'Mông' }, { name: 'Dài quần' }],
    rows: { XS: [62, 86, 96], S: [66, 90, 98], M: [70, 94, 100], L: [74, 98, 102], XL: [78, 102, 104] },
  },
  dresses: {
    title: 'Bảng size váy và đầm',
    columns: [{ name: 'Ngực' }, { name: 'Eo' }, { name: 'Mông' }],
    rows: { XS: [80, 62, 86], S: [84, 66, 90], M: [88, 70, 94], L: [92, 74, 98], XL: [96, 78, 102] },
  },
};
