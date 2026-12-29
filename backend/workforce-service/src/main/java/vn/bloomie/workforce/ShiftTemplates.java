package vn.bloomie.workforce;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Ca mẫu và định mức W-71 (FR-SHF-01). Sửa mẫu không đổi ca đã xếp. */
@RestController
@RequestMapping("/v1/shift-templates")
class ShiftTemplates {
    /** Ca chính có định mức, ca ngắn thì không (BR-35). */
    enum Kind { MAIN, SHORT }

    /** @param weekday số người cần ngày thường, null với ca ngắn */
    record Template(UUID id, String name, Kind kind, @JsonFormat(pattern = "HH:mm") LocalTime start,
                    @JsonFormat(pattern = "HH:mm") LocalTime end, Integer weekday, Integer weekend) {}

    record TemplateList(List<Template> templates) {}

    record Request(@NotNull UUID branchId, @NotBlank @Size(max = 30) String name, @NotNull Kind kind, @NotNull LocalTime start,
                   @NotNull LocalTime end, @Max(99) Integer weekday, @Max(99) Integer weekend) {}

    static final Duration SHORTEST = Duration.ofHours(4);
    static final Duration LONGEST = Duration.ofHours(8);

    private final JdbcClient db;

    ShiftTemplates(JdbcClient db) {
        this.db = db;
    }

    @GetMapping
    TemplateList list(@RequestParam UUID branchId) {
        Caller.current().require(Permission.SHIFT_TEMPLATE, Action.VIEW, branchId);
        return new TemplateList(at(branchId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, UUID> add(@Valid @RequestBody Request r) {
        Caller.current().require(Permission.SHIFT_TEMPLATE, Action.CREATE, r.branchId());
        check(r);
        var id = UUID.randomUUID();
        save(() -> db.sql("""
                INSERT INTO shift_template (id, branch_id, name, kind, start_time, end_time, headcount_weekday, headcount_weekend)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)""")
                .params(id, r.branchId(), r.name().strip(), r.kind().name(), r.start(), r.end(), people(r, r.weekday()), people(r, r.weekend()))
                .update());
        return Map.of("id", id);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void change(@PathVariable UUID id, @Valid @RequestBody Request r) {
        require(Action.UPDATE, id);
        check(r);
        save(() -> db.sql("""
                UPDATE shift_template SET name = ?, kind = ?, start_time = ?, end_time = ?, headcount_weekday = ?, headcount_weekend = ?
                WHERE id = ?""")
                .params(r.name().strip(), r.kind().name(), r.start(), r.end(), people(r, r.weekday()), people(r, r.weekend()), id)
                .update());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable UUID id) {
        require(Action.REMOVE, id);
        db.sql("UPDATE shift_template SET active = false WHERE id = ?").param(id).update();
    }

    /** Ca chính trước, rồi theo giờ. */
    List<Template> at(UUID branchId) {
        return db.sql("""
                SELECT id, name, kind, start_time AS start, end_time AS end, headcount_weekday AS weekday, headcount_weekend AS weekend
                FROM shift_template WHERE branch_id = ? AND active ORDER BY kind, start_time, end_time, name""")
                .param(branchId).query(Template.class).list();
    }

    private void require(Action action, UUID id) {
        var branch = db.sql("SELECT branch_id FROM shift_template WHERE id = ? AND active").param(id)
                .query(UUID.class).optional().orElseThrow(Schedules::notFound);
        Caller.current().require(Permission.SHIFT_TEMPLATE, action, branch);
    }

    private static void check(Request r) {
        if (!r.start().isBefore(r.end())) throw Schedules.timeOrder();
        if (r.kind() == Kind.MAIN) {
            if (r.weekday() == null || r.weekday() < 1 || r.weekend() == null || r.weekend() < 1) {
                throw Schedules.refused("HEADCOUNT", "Ca chính cần ít nhất 1 người, cả ngày thường và cuối tuần.");
            }
            return;
        }
        var length = Duration.between(r.start(), r.end());
        if (length.compareTo(SHORTEST) < 0 || length.compareTo(LONGEST) > 0) {
            throw Schedules.refused("SHORT_HOURS", "Ca ngắn dài từ 4 đến 8 tiếng.");
        }
    }

    private static Integer people(Request r, Integer wanted) {
        return r.kind() == Kind.MAIN ? wanted : null;
    }

    private static void save(Runnable write) {
        try {
            write.run();
        } catch (DuplicateKeyException e) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "NAME_TAKEN", "Đã có ca mẫu tên này, bạn đặt tên khác.");
        }
    }
}
