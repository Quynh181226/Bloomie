package vn.bloomie.workforce;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

/** Ai đang trong ca, màn bán hàng hỏi để chọn người tư vấn (FR-POS-08, TC-POS-04-03). */
class OnDutyTest extends ApiTest {

    @Test
    void onlyPeopleWhoClockedInHereAndHaveNotLeft() {
        var linh = person("Trần Linh", store1);
        var huy = person("Lê Huy", store1);
        shift(thisWeek, linh, TODAY, "06:45", "14:45");
        clocked(shift(thisWeek, vy, TODAY, "06:45", "14:45"), false);
        clocked(shift(thisWeek, minh, TODAY, "06:45", "14:45"), true);
        clocked(shift(thisWeek, huy, yesterday(), "06:45", "14:45"), false);
        var away = person("Mai nơi khác", store2);
        clocked(shift(schedule(store2, MONDAY, "PUBLISHED"), away, TODAY, "06:45", "14:45"), false);

        var response = http.exchange("/v1/kiosk/on-duty", HttpMethod.GET, asked(pin(vy, store1, "SELL")), Object.class);
        assertThat(response.getBody()).isEqualTo(List.of(Map.of("id", vy.employeeId().toString(), "name", "Phạm Thảo Vy")));
    }

    @Test
    void onlyThePinSessionOfATillMayAsk() {
        assertThat(get("/v1/kiosk/on-duty", manager()).status()).isEqualTo(403);
        assertThat(get("/v1/kiosk/on-duty", device(store1)).status()).isEqualTo(403);
    }

    private static LocalDate yesterday() {
        return TODAY.minusDays(1);
    }

    private static HttpEntity<Void> asked(String token) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return new HttpEntity<>(headers);
    }

    private void clocked(UUID shift, boolean left) {
        var in = Timestamp.from(clock.now.minusSeconds(7200));
        db.sql("INSERT INTO attendance_record (id, assignment_id, check_in_at, check_in_terminal_id, late_min) VALUES (?, ?, ?, ?, 0)")
                .params(UUID.randomUUID(), shift, in, UUID.randomUUID()).update();
        if (left) db.sql("UPDATE attendance_record SET check_out_at = ? WHERE assignment_id = ?").params(Timestamp.from(clock.now), shift).update();
    }
}
