package vn.bloomie.commerce;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** Email cho khách của website. Không dùng SMS để cửa hàng không tốn phí tin nhắn (D-072). */
@Component
class WebMailer {
    private static final Logger LOG = LoggerFactory.getLogger(WebMailer.class);

    private final JavaMailSender mail;
    private final String from;
    private final String inbox;
    private final String site;

    WebMailer(JavaMailSender mail, @Value("${bloomie.website.mail-from}") String from, @Value("${bloomie.website.inbox}") String inbox,
              @Value("${bloomie.website.address}") String site) {
        this.mail = mail;
        this.from = from;
        this.inbox = inbox;
        this.site = site;
    }

    /** Gửi sau khi việc đã lưu xong và không bắt khách chờ. Hộp thư hỏng thì việc của khách vẫn xong. */
    void later(String to, String subject, String text) {
        if (to == null || to.isBlank()) return;
        Runnable send = () -> Thread.startVirtualThread(() -> {
            try {
                now(to, subject, text);
            } catch (MailException e) {
                LOG.warn("Chưa gửi được email \"{}\": {}", subject, e.getMessage());
            }
        });
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            send.run();
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                send.run();
            }
        });
    }

    void now(String to, String subject, String text) {
        var message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text + "\n\nBloomie");
        mail.send(message);
    }

    /** Địa chỉ đầy đủ của một trang trên website. */
    String link(String path) {
        return site + path;
    }

    void toShop(String subject, String text) {
        later(inbox, subject, text);
    }
}
