package vn.bloomie.identity;

import java.time.Duration;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpMethod;

import static org.assertj.core.api.Assertions.assertThat;

/** US-SYS-01 AC3, AC4 (D-072) và đổi mật khẩu. */
@Import(PasswordTest.Inbox.class)
class PasswordTest extends ApiTest {
    private static final String NEW = "matkhaumoi456";

    record Mail(String to, String code) {}

    @TestConfiguration
    static class Inbox {
        final BlockingQueue<Mail> mails = new LinkedBlockingQueue<>();

        @Bean
        @Primary
        CodeMailer inboxMailer() {
            return (to, code) -> mails.add(new Mail(to, code));
        }
    }

    @Autowired Inbox inbox;

    @BeforeEach
    void emptyInbox() {
        inbox.mails.clear();
    }

    @Test
    void emailedCodeSetsANewPasswordAndSignsIn() throws Exception {
        var staff = person("STAFF", store1);
        var oldSession = login(staff.phone(), PASSWORD);
        for (var i = 0; i < 5; i++) login(staff.phone(), "sai");

        var asked = forgot(staff.email().toUpperCase());
        assertThat(asked.status()).isEqualTo(202);
        var mail = nextMail();
        assertThat(mail.to()).isEqualTo(staff.email());
        assertThat(mail.code()).matches("\\d{6}");

        var reset = reset(staff.email(), mail.code(), NEW);
        assertThat(reset.status()).isEqualTo(200);
        assertThat(call(HttpMethod.GET, "/v1/me", reset.text("accessToken"), null).status()).isEqualTo(200);
        assertThat(login(staff.phone(), NEW).status()).as("hết khóa ngay sau khi đặt lại").isEqualTo(200);
        assertThat(login(staff.phone(), PASSWORD).status()).isEqualTo(401);
        assertThat(refresh(oldSession).status()).as("phiên cũ phải dừng").isEqualTo(401);
        assertThat(reset(staff.email(), mail.code(), NEW).status()).as("mã chỉ dùng một lần").isEqualTo(422);
    }

    @Test
    void unknownOrDisabledEmailLooksTheSameButSendsNothing() throws Exception {
        var staff = person("STAFF", store1);
        var gone = person("STAFF", store1);
        db.sql("UPDATE app_user SET status = 'disabled' WHERE id = ?").param(gone.userId()).update();
        var nobody = "khong-co-" + UUID.randomUUID() + "@bloomie.example";

        var known = forgot(staff.email());
        assertThat(forgot(nobody)).isEqualTo(known);
        assertThat(forgot(gone.email())).isEqualTo(known);
        assertThat(nextMail().to()).isEqualTo(staff.email());
        assertThat(inbox.mails.poll(1, TimeUnit.SECONDS)).isNull();

        assertThat(reset(nobody, "123456", NEW)).isEqualTo(reset(staff.email(), "000000", NEW));
    }

    @Test
    void codeExpiresAfterFiveMinutes() throws Exception {
        var staff = person("STAFF", store1);
        forgot(staff.email());
        var code = nextMail().code();
        clock.ahead = Duration.ofSeconds(301);
        assertThat(reset(staff.email(), code, NEW).body()).containsEntry("code", "CODE_INVALID");
    }

    @Test
    void fiveWrongGuessesSpendTheCode() throws Exception {
        var staff = person("STAFF", store1);
        forgot(staff.email());
        var code = nextMail().code();
        var wrong = code.equals("111111") ? "222222" : "111111";
        for (var i = 0; i < 5; i++) assertThat(reset(staff.email(), wrong, NEW).status()).isEqualTo(422);
        assertThat(reset(staff.email(), code, NEW).status()).isEqualTo(422);
    }

    @Test
    void resendWaitsAMinuteAndReplacesTheOldCode() throws Exception {
        var staff = person("STAFF", store1);
        forgot(staff.email());
        var first = nextMail().code();
        forgot(staff.email());
        assertThat(inbox.mails.poll(1, TimeUnit.SECONDS)).as("chưa đủ 60 giây").isNull();
        clock.ahead = Duration.ofSeconds(61);
        forgot(staff.email());
        var second = nextMail().code();
        if (!first.equals(second)) assertThat(reset(staff.email(), first, NEW).status()).isEqualTo(422);
        assertThat(reset(staff.email(), second, NEW).status()).isEqualTo(200);
    }

    @Test
    void atMostFiveCodesAnHour() throws Exception {
        var staff = person("STAFF", store1);
        for (var i = 0; i < 5; i++) {
            clock.ahead = Duration.ofSeconds(61L * i);
            forgot(staff.email());
            nextMail();
        }
        clock.ahead = Duration.ofMinutes(10);
        forgot(staff.email());
        assertThat(inbox.mails.poll(1, TimeUnit.SECONDS)).isNull();
        clock.ahead = Duration.ofMinutes(62);
        forgot(staff.email());
        nextMail();
    }

    @Test
    void weakPasswordIsRefusedWithoutSpendingTheCode() throws Exception {
        var staff = person("STAFF", store1);
        forgot(staff.email());
        var code = nextMail().code();
        for (var weak : new String[] {"ngan1", "khongcoso", "1234567890"}) {
            assertThat(reset(staff.email(), code, weak).body()).containsEntry("code", "WEAK_PASSWORD");
        }
        assertThat(reset(staff.email(), code, NEW).status()).isEqualTo(200);
    }

    @Test
    void codeIsNotStoredInTheClear() throws Exception {
        var staff = person("STAFF", store1);
        forgot(staff.email());
        var code = nextMail().code();
        assertThat(db.sql("SELECT code_hash FROM email_code WHERE user_id = ?").param(staff.userId()).query(String.class).single())
                .doesNotContain(code).isNotEqualTo(Tokens.hash(code));
    }

    @Test
    void changingPasswordNeedsTheCurrentOneAndEndsOtherSessions() {
        var staff = person("STAFF", store1);
        var other = login(staff.phone(), PASSWORD);
        var token = tokenOf(staff);
        assertThat(change(token, "sai-roi-1", NEW).body()).containsEntry("code", "WRONG_CREDENTIALS").containsEntry("attemptsLeft", 4);
        assertThat(change(token, PASSWORD, "yeu").body()).containsEntry("code", "WEAK_PASSWORD");
        var changed = change(token, PASSWORD, NEW);
        assertThat(changed.status()).isEqualTo(200);
        assertThat(refresh(other).status()).isEqualTo(401);
        assertThat(refresh(changed).status()).isEqualTo(200);
        assertThat(login(staff.phone(), NEW).status()).isEqualTo(200);
        assertThat(change(null, NEW, PASSWORD).status()).isEqualTo(401);
    }

    private Mail nextMail() throws InterruptedException {
        var mail = inbox.mails.poll(5, TimeUnit.SECONDS);
        assertThat(mail).as("email có mã").isNotNull();
        return mail;
    }

    private Reply forgot(String email) {
        return post("/v1/auth/password/forgot", null, Map.of("email", email));
    }

    private Reply reset(String email, String code, String password) {
        return post("/v1/auth/password/reset", null,
                Map.of("email", email, "code", code, "newPassword", password, "client", "ADMIN_WEB"));
    }

    private Reply change(String token, String current, String next) {
        return call(HttpMethod.PUT, "/v1/me/password", token,
                Map.of("currentPassword", current, "newPassword", next, "client", "ADMIN_WEB"));
    }

    private Reply refresh(Reply session) {
        return post("/v1/auth/refresh", null, Map.of("refreshToken", session.text("refreshToken")));
    }
}
