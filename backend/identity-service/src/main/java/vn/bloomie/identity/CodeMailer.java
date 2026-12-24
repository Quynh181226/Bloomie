package vn.bloomie.identity;

/** Gửi mã lấy lại mật khẩu. */
interface CodeMailer {
    void send(String email, String code);
}
