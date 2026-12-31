package vn.bloomie.workforce;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

/**
 * Tính công một ca theo phút (BR-10): trong ân hạn thì tính theo giờ ca, quá ân hạn thì tính theo giờ bấm,
 * ngoài giờ ca không tính. Máy quầy và chỗ duyệt chỉnh công dùng chung.
 */
final class WorkTime {
    /** Ở lại ít hơn mức này thì bỏ qua, không đưa Quản lý duyệt (D-094). */
    static final int OVERTIME_FROM = 15;

    private WorkTime() {}

    static int late(LocalDateTime start, LocalDateTime in, int grace) {
        var late = minutes(start, in);
        return late > grace ? late : 0;
    }

    static int earlyLeave(LocalDateTime end, LocalDateTime out, int grace) {
        var left = minutes(out, end);
        return left > grace ? left : 0;
    }

    static int worked(LocalDateTime start, LocalDateTime end, int late, int earlyLeave) {
        return Math.max(0, minutes(start, end) - late - earlyLeave);
    }

    /** Phần ở lại sau giờ kết ca. */
    static int extra(LocalDateTime end, LocalDateTime out) {
        var extra = minutes(end, out);
        return extra >= OVERTIME_FROM ? extra : 0;
    }

    /** Bỏ phần giây: 06:50:59 vẫn là 06:50. */
    static LocalDateTime local(Instant at) {
        return LocalDateTime.ofInstant(at, Shifts.ZONE).truncatedTo(ChronoUnit.MINUTES);
    }

    private static int minutes(LocalDateTime from, LocalDateTime to) {
        return (int) Duration.between(from, to).toMinutes();
    }
}
