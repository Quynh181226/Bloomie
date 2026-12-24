package vn.bloomie.workforce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import java.util.UUID;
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
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Việc mẫu để giao nhanh (FR-TSK-05). Không tự giao, sửa mẫu không đổi việc đã giao. */
@RestController
@RequestMapping("/v1/task-templates")
class TaskTemplates {
    /** Nên làm đầu, trong hay cuối ca. */
    enum Part { START, DURING, END }

    record Template(UUID id, String content, Part part, boolean photoRequired) {}

    record TemplateList(List<Template> templates) {}

    record Request(@NotNull UUID branchId, @NotBlank @Size(max = 160) String content, @NotNull Part part, boolean photoRequired) {}

    private final JdbcClient db;

    TaskTemplates(JdbcClient db) {
        this.db = db;
    }

    @GetMapping
    TemplateList list(@RequestParam UUID branchId) {
        Caller.current().require(Permission.TASK_TEMPLATE, Action.VIEW, branchId);
        return new TemplateList(db.sql("""
                SELECT id, content, suggested_part AS part, photo_required FROM task_template WHERE branch_id = ? AND active
                ORDER BY CASE suggested_part WHEN 'START' THEN 1 WHEN 'DURING' THEN 2 ELSE 3 END, content""")
                .param(branchId).query(Template.class).list());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, UUID> add(@Valid @RequestBody Request r) {
        Caller.current().require(Permission.TASK_TEMPLATE, Action.CREATE, r.branchId());
        var id = UUID.randomUUID();
        db.sql("INSERT INTO task_template (id, branch_id, content, suggested_part, photo_required) VALUES (?, ?, ?, ?, ?)")
                .params(id, r.branchId(), r.content().strip(), r.part().name(), r.photoRequired()).update();
        return Map.of("id", id);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void change(@PathVariable UUID id, @Valid @RequestBody Request r) {
        require(Action.UPDATE, id);
        db.sql("UPDATE task_template SET content = ?, suggested_part = ?, photo_required = ? WHERE id = ?")
                .params(r.content().strip(), r.part().name(), r.photoRequired(), id).update();
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable UUID id) {
        require(Action.REMOVE, id);
        db.sql("UPDATE task_template SET active = false WHERE id = ?").param(id).update();
    }

    private void require(Action action, UUID id) {
        var branch = db.sql("SELECT branch_id FROM task_template WHERE id = ? AND active").param(id)
                .query(UUID.class).optional().orElseThrow(Tasks::notFound);
        Caller.current().require(Permission.TASK_TEMPLATE, action, branch);
    }
}
