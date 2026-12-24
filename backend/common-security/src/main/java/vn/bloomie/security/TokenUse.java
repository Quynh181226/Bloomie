package vn.bloomie.security;

/** Loại token (ADR-005). Mã duyệt của Quản lý cố ý không nằm ở đây vì nó không mở phiên. */
public enum TokenUse {
    /** Người đăng nhập bằng mật khẩu trên web quản trị hoặc app. */
    USER,
    /** Người đã nhập PIN ở máy quầy. */
    KIOSK,
    /** Bản thân máy quầy, chưa biết ai đang đứng. */
    DEVICE;

    public String claim() {
        return name().toLowerCase(java.util.Locale.ROOT);
    }
}
