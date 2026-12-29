package vn.bloomie.security;

/**
 * 70 dòng quyền của DOC-16. Ba cột chữ là Chủ, Quản lý, Nhân viên, chép đúng ký hiệu của tài liệu:
 * X xem, T thêm, S sửa, Ẩ xóa hoặc ẩn, D duyệt, (m) chỉ của mình, — không có quyền.
 * PermissionMatrixTest đối chiếu từng dòng với tài liệu, nên đổi quyền thì sửa cả hai nơi.
 */
public enum Permission {
    /** Tài khoản người dùng */
    ACCOUNT(1, "X T S Ẩ", "X T", "—"),
    /** Gán vai trò theo từng nơi. "T" của Quản lý chỉ là gán Nhân viên ở nơi mình lúc thêm người mới (D-080), API tạo nhân viên phải tự kiểm. */
    ROLE_ASSIGNMENT(2, "X T S", "T", "—"),
    /** Cửa hàng, kho tổng, đăng ký máy chấm công */
    PLACE(3, "X T S", "X S", "—"),
    /** Ngưỡng nghiệp vụ (10%, 60 ngày, 200.000đ, ân hạn…) */
    THRESHOLD(4, "X S", "X", "—"),
    /** Mật khẩu của mình */
    OWN_PASSWORD(5, "S (m)", "S (m)", "S (m)"),
    /** Hồ sơ nhân viên (thông tin chung, loại hình) */
    EMPLOYEE_PROFILE(6, "X T S", "X T S", "X (m)"),
    /** Mức lương */
    EMPLOYEE_PAY(7, "X S", "—", "X (m)"),
    /** Nhóm hàng, thương hiệu */
    CATEGORY_BRAND(8, "X T S Ẩ", "X T S Ẩ", "X"),
    /** Sản phẩm, biến thể, SKU, mã vạch, lô */
    PRODUCT(9, "X T S Ẩ", "X T S Ẩ", "X"),
    /** Giá bán */
    SELLING_PRICE(10, "X S", "X S", "X"),
    /** Giá vốn từng đợt nhập */
    COST_PRICE(11, "X", "X S", "—"),
    /** Nhà cung cấp */
    SUPPLIER(12, "X", "X T S Ẩ", "X"),
    /** Đơn đặt hàng NCC (lập, gửi, chọn nơi nhận) */
    PURCHASE_ORDER(13, "X", "X T S", "X"),
    /** Hủy đơn đặt chưa giao (ghi lý do) */
    PURCHASE_ORDER_CANCEL(14, "X", "D", "—"),
    /** Phiếu nhận hàng: kiểm đếm, sửa số lượng theo số nhận được */
    GOODS_RECEIPT(15, "X", "X T S", "X T S"),
    /** Chọn nhận hay từ chối: thừa, ngoài đơn, HSD dưới ngưỡng, không có đơn */
    RECEIPT_EXCEPTION(16, "X", "D", "D"),
    /** Xác nhận phiếu nhận (tăng tồn) */
    RECEIPT_CONFIRMATION(17, "X", "D", "D"),
    /** Tồn kho theo SKU / lô, tồn giữ, tồn khả dụng */
    STOCK(18, "X", "X", "X"),
    /** Cảnh báo hết hàng, lô cận hạn */
    STOCK_ALERT(19, "X", "X", "X"),
    /** Khách hàng, lịch sử mua */
    CUSTOMER(20, "X", "X T S", "X T S"),
    /** Đơn bán tại quầy: tạo, thanh toán, in hóa đơn */
    POS_SALE(21, "X", "X T", "X T"),
    /** Chọn / đổi người tư vấn trước thanh toán */
    SALES_ADVISOR(22, "—", "S", "S"),
    /** Giảm giá đến ngưỡng */
    DISCOUNT(23, "—", "T", "T"),
    /** Duyệt giảm giá vượt ngưỡng (PIN) */
    DISCOUNT_APPROVAL(24, "D", "D", "—"),
    /** Xem đơn đã bán */
    SOLD_ORDER(25, "X", "X", "X (m)"),
    /** Danh sách đơn website, chi tiết đơn */
    WEB_ORDER(26, "X", "X", "X"),
    /** Cập nhật Đóng gói, Đang giao, mã vận đơn */
    WEB_ORDER_PROGRESS(27, "X", "S", "S"),
    /** Bấm Đã nhận tiền, xác nhận Hoàn thành / Hoàn hàng */
    WEB_ORDER_COMPLETION(28, "X", "S", "S"),
    /** Nhập hàng hoàn vào kho */
    WEB_ORDER_RESTOCK(29, "X", "S", "S"),
    /** Hủy đơn (Mới / Đóng gói) */
    WEB_ORDER_CANCEL(30, "X", "S", "S"),
    /** Mở / đóng ca thu ngân, đếm tiền */
    CASH_SHIFT(31, "—", "T (m)", "T (m)"),
    /** Kiểm tra lệch két: đối chiếu từng nguồn, lưu tạm */
    CASH_DISCREPANCY_CHECK(32, "X S", "X S", "—"),
    /** Chốt, mở lại hồ sơ lệch két */
    CASH_DISCREPANCY_DECISION(33, "X D", "D", "X (m)"),
    /** Xem ca thu ngân, chênh lệch */
    CASH_SHIFT_HISTORY(34, "X", "X", "X (m)"),
    /** Ca mẫu, định mức người */
    SHIFT_TEMPLATE(35, "X", "X T S Ẩ", "—"),
    /** Lịch tuần: xếp, công bố (lý do nếu thiếu người) */
    WEEKLY_SCHEDULE(36, "X", "X T S D", "—"),
    /** Đăng ký ca rảnh */
    SHIFT_AVAILABILITY(37, "—", "T S (m)", "T S (m)"),
    /** Xem lịch đã công bố */
    PUBLISHED_SCHEDULE(38, "X", "X", "X (m)"),
    /** Chấm vào / ra ca */
    CLOCK_IN(39, "—", "T (m)", "T (m)"),
    /** Lượt chấm, giờ công, muộn / về sớm */
    ATTENDANCE(40, "X", "X", "X (m)"),
    /** Gửi yêu cầu chỉnh công */
    ATTENDANCE_CORRECTION(41, "—", "T (m)", "T (m)"),
    /** Duyệt / từ chối chỉnh công */
    ATTENDANCE_CORRECTION_DECISION(42, "X D", "D", "—"),
    /** Bảng công tháng: xác nhận công của mình; chốt công, mở lại chốt */
    TIMESHEET(43, "X", "X D", "X D (m)"),
    /** Việc mẫu để giao nhanh */
    TASK_TEMPLATE(44, "X", "X T S Ẩ", "—"),
    /** Giao việc cho từng người: theo tuần, theo ngày, trong ca */
    TASK_ASSIGNMENT(45, "X", "X T S Ẩ", "—"),
    /** Đổi người, dời ngày, bỏ, trả lại việc */
    TASK_CHANGE(46, "X", "X T S Ẩ", "—"),
    /** Việc của mình: tích xong, đính ảnh */
    OWN_TASK(47, "—", "S (m)", "S (m)"),
    /** Chính sách lương, % hoa hồng, thưởng chuyên cần */
    SALARY_POLICY(48, "X T S", "—", "X (m)"),
    /** Xin tạm ứng */
    ADVANCE_REQUEST(49, "—", "T (m)", "T (m)"),
    /** Duyệt tạm ứng */
    ADVANCE_DECISION(50, "D", "—", "—"),
    /** Bảng lương: xem nháp, điều chỉnh, bồi thường, duyệt, khóa */
    PAYROLL_RUN(51, "X S D", "—", "—"),
    /** Đánh dấu Đã trả */
    PAYROLL_PAYMENT(52, "D", "—", "—"),
    /** Phiếu lương: xem, xác nhận, hỏi */
    PAYSLIP(53, "X", "X D (m)", "X D (m)"),
    /** Trả lời câu hỏi về phiếu lương */
    PAYSLIP_REPLY(54, "S", "—", "—"),
    /** Dashboard bán hàng */
    SALES_DASHBOARD(55, "X", "X", "—"),
    /** Doanh số theo nhân viên */
    SALES_BY_EMPLOYEE(56, "X", "X", "X (m)"),
    /** Chi phí lương / doanh thu */
    LABOUR_COST(57, "X", "—", "—"),
    /** Dashboard rút gọn trên app */
    OWNER_APP_DASHBOARD(58, "X", "—", "—"),
    /** Thông báo đẩy của mình */
    NOTIFICATION(59, "X", "X", "X"),
    /** Đổi trả ở quầy: lập phiếu, đổi món, nhập tài khoản khách */
    RETURN_SLIP(60, "X", "X T", "X T"),
    /** Duyệt hoàn tiền, chuyển khoản, nhập mã giao dịch. Người duyệt phải khác người lập phiếu (D-085), API phải tự kiểm. */
    REFUND_APPROVAL(61, "D", "D", "—"),
    /** Cho đổi món lần thứ hai khi khách đổi ý */
    SECOND_EXCHANGE_APPROVAL(62, "D", "D", "—"),
    /** Để tiền lại két ngoài 950.000đ – 1.050.000đ (PIN) */
    CASH_FLOAT_EXCEPTION(63, "D", "D", "—"),
    /** Yêu cầu đổi trả từ website (W-22) */
    WEB_RETURN_REQUEST(64, "X S D", "X S D", "X S"),
    /** Đánh giá: trả lời, ẩn (W-23) */
    WEB_REVIEW(65, "X S Ẩ", "X S Ẩ", "—"),
    /** Lịch hẹn tư vấn (W-24) */
    BOOKING(66, "X T S", "X T S", "X"),
    /** Hàng trên website: ảnh, mô tả, bật tắt (W-33) */
    WEB_PRODUCT(67, "X T S", "X T S", "X"),
    /** Mã giảm giá, freeship (W-34) */
    PROMO_CODE(68, "X T S Ẩ", "X", "X"),
    /** Trang chủ website (W-35) */
    WEB_HOME(69, "X S", "X S", "—"),
    /** Phí giao, cách trả tiền, tạm đóng (W-36) */
    WEB_SETTINGS(70, "X S", "X", "—");

    enum Scope { NONE, OWN, ALL }

    private final int row;
    private final String owner;
    private final String manager;
    private final String staff;

    Permission(int row, String owner, String manager, String staff) {
        this.row = row;
        this.owner = owner;
        this.manager = manager;
        this.staff = staff;
    }

    int row() {
        return row;
    }

    String cell(Role role) {
        return switch (role) {
            case OWNER -> owner;
            case MANAGER -> manager;
            case STAFF -> staff;
        };
    }

    Scope scope(Role role, Action action) {
        var symbols = java.util.List.of(cell(role).split(" "));
        if (!symbols.contains(action.symbol)) return Scope.NONE;
        return symbols.contains("(m)") ? Scope.OWN : Scope.ALL;
    }
}
