package vn.bloomie.notification;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.StreamSupport;
import vn.bloomie.events.Event;

/** Một dòng thông báo gửi cho một người: câu chữ theo M-70 và màn mở khi bấm (sitemap N3). */
record Notice(UUID userId, String title, String deepLink) {
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd/MM");
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");
    /** Cột title dài 160, phần còn lại của câu dài nhất chưa tới 60. */
    private static final int LONGEST_NAME = 100;

    /** Loại sự kiện chưa biết thì không báo ai. */
    static List<Notice> of(Event event) {
        var p = event.payload();
        return switch (event.type()) {
            case "SchedulePublished" -> {
                var monday = date(p, "weekStart");
                yield each(p, "Lịch tuần " + DAY.format(monday) + " đã công bố", "/app/schedule?day=" + monday);
            }
            case "ScheduleChanged" -> {
                var date = date(p, "date");
                yield one(p, "Ca của bạn " + day(date) + " đã được sửa", "/app/schedule?day=" + date);
            }
            case "ShiftDeclined" -> one(p, name(p, "name") + " không làm được ca " + day(date(p, "date")),
                    week(event));
            case "LateRepeated" -> each(p, name(p, "name") + " đi muộn lần thứ " + need(p, "count").asInt() + " trong tháng "
                    + date(p, "date").getMonthValue(), timesheet(event, "", date(p, "date")));
            case "AttendancePhotoMissing" -> each(p, name(p, "name") + " chấm công lúc " + moment(p, "at") + " thiếu ảnh, webcam lỗi",
                    timesheet(event, "", Instant.parse(need(p, "at").asText()).atZone(ZONE).toLocalDate()));
            case "RequestSubmitted" -> each(p, name(p, "name") + " xin chỉnh công ca " + day(date(p, "date")),
                    timesheet(event, "/requests", date(p, "date")));
            case "RequestDecided" -> one(p, "Yêu cầu chỉnh công ca " + day(date(p, "date"))
                    + (need(p, "approved").asBoolean() ? " đã được duyệt" : " bị từ chối: " + name(p, "note")), ownTimesheet(YearMonth.from(date(p, "date"))));
            case "OvertimeDecided" -> one(p, need(p, "minutes").asInt() + " phút làm thêm " + day(date(p, "date"))
                    + (need(p, "approved").asBoolean() ? " đã được duyệt" : " không được duyệt: " + name(p, "note")), ownTimesheet(YearMonth.from(date(p, "date"))));
            case "TimesheetSent" -> {
                var month = YearMonth.parse(need(p, "month").asText());
                yield each(p, "Bảng công tháng " + month.getMonthValue() + " đã có, bạn xem rồi xác nhận nhé", ownTimesheet(month));
            }
            case "TaskAssigned" -> {
                var days = need(p, "dates").size();
                yield days > 1 ? one(p, "Việc mới: " + name(p, "title") + ", " + days + " ngày từ " + firstDay(p), "/app/tasks")
                        : one(p, "Việc mới: " + name(p, "title") + ", hạn " + due(p), task(p));
            }
            case "TaskMoved" -> one(p, "Việc " + name(p, "title") + " đổi hạn thành " + due(p), task(p));
            case "TaskReturned" -> one(p, "Việc " + name(p, "title") + " cần làm lại, hạn " + due(p), task(p));
            case "TaskReassigned" -> one(p, "Việc " + name(p, "title") + " ngày " + firstDay(p) + " đã chuyển cho người khác", "/app/tasks");
            case "TaskCancelled" -> one(p, "Việc " + name(p, "title") + " ngày " + firstDay(p) + " đã bỏ", "/app/tasks");
            default -> List.of();
        };
    }

    private static List<Notice> one(JsonNode payload, String title, String link) {
        return List.of(new Notice(UUID.fromString(need(payload, "userId").asText()), title, link));
    }

    private static List<Notice> each(JsonNode payload, String title, String link) {
        return StreamSupport.stream(need(payload, "userIds").spliterator(), false)
                .map(id -> new Notice(UUID.fromString(id.asText()), title, link)).toList();
    }

    private static String week(Event event) {
        return "/admin/shifts?week=" + date(event.payload(), "weekStart") + "&place=" + event.branchId();
    }

    /** W-73, W-74 của tháng đó ở nơi có chuyện. */
    private static String timesheet(Event event, String tab, LocalDate day) {
        return "/admin/attendance" + tab + "?month=" + YearMonth.from(day) + "&place=" + event.branchId();
    }

    /** M-12 */
    private static String ownTimesheet(YearMonth month) {
        return "/app/schedule/attendance?month=" + month;
    }

    private static String task(JsonNode payload) {
        return "/app/tasks/" + need(payload, "taskId").asText();
    }

    private static String name(JsonNode payload, String field) {
        var name = need(payload, field).asText();
        return name.length() > LONGEST_NAME ? name.substring(0, LONGEST_NAME - 1).strip() + "…" : name;
    }

    private static String due(JsonNode payload) {
        return moment(payload, "dueAt");
    }

    /** 06:42 T5 24/12 */
    private static String moment(JsonNode payload, String field) {
        var at = Instant.parse(need(payload, field).asText()).atZone(ZONE);
        return TIME.format(at) + " " + day(at.toLocalDate());
    }

    private static String firstDay(JsonNode payload) {
        return day(LocalDate.parse(need(payload, "dates").path(0).asText()));
    }

    private static LocalDate date(JsonNode payload, String field) {
        return LocalDate.parse(need(payload, field).asText());
    }

    private static String day(LocalDate date) {
        return (date.getDayOfWeek() == DayOfWeek.SUNDAY ? "CN" : "T" + (date.getDayOfWeek().getValue() + 1)) + " " + DAY.format(date);
    }

    private static JsonNode need(JsonNode payload, String field) {
        if (!payload.hasNonNull(field)) throw new IllegalArgumentException("Sự kiện thiếu " + field);
        return payload.get(field);
    }
}
