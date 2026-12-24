package vn.bloomie.identity;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
class SmtpCodeMailer implements CodeMailer {
    private final JavaMailSender mail;
    private final String from;

    SmtpCodeMailer(JavaMailSender mail, @Value("${bloomie.identity.mail-from}") String from) {
        this.mail = mail;
        this.from = from;
    }

    @Override
    public void send(String email, String code) {
        var message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(email);
        message.setSubject("Mã đặt lại mật khẩu Bloomie");
        message.setText("""
                Mã của bạn là %s, dùng được trong 5 phút.

                Đừng đưa mã này cho ai. Nếu bạn không yêu cầu, bạn bỏ qua email này nhé.""".formatted(code));
        mail.send(message);
    }
}
