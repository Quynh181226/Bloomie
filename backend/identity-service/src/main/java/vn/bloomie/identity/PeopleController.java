package vn.bloomie.identity;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.identity.Employees.Added;
import vn.bloomie.identity.Employees.Change;
import vn.bloomie.identity.Employees.Employee;
import vn.bloomie.identity.Employees.EmploymentType;
import vn.bloomie.identity.Employees.NewEmployee;
import vn.bloomie.identity.RoleAssignments.Assignment;
import vn.bloomie.identity.RoleAssignments.Holder;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Role;

/** Việc quản lý người khác (W-70, W-99). */
@RestController
class PeopleController {
    record RoleAt(@NotNull Role role, @NotNull UUID branchId) {}

    record RolesRequest(@NotEmpty @Size(max = 50) List<@Valid @NotNull RoleAt> roles) {}

    record AddRequest(@NotBlank @Size(max = 120) String fullName, @NotBlank @Size(max = 20) String phone,
                      @NotBlank @Email @Size(max = 120) String email, @NotNull EmploymentType employmentType,
                      @NotNull LocalDate startDate, @NotNull Role role, @NotNull UUID branchId) {}

    record ChangeRequest(@NotBlank @Size(max = 120) String fullName, @NotBlank @Size(max = 20) String phone,
                         @NotBlank @Email @Size(max = 120) String email,
                         @NotNull EmploymentType employmentType, @NotNull Role role, @NotNull UUID branchId) {}

    record LeaveRequest(@NotNull LocalDate lastDay) {}

    record NewPin(String pin) {}

    record NewPassword(String temporaryPassword) {}

    private final RoleAssignments assignments;
    private final Employees employees;

    PeopleController(RoleAssignments assignments, Employees employees) {
        this.assignments = assignments;
        this.employees = employees;
    }

    @GetMapping("/v1/role-assignments")
    List<Holder> roleHolders() {
        return assignments.holders(Caller.current());
    }

    @PutMapping("/v1/users/{id}/roles")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void assignRoles(@PathVariable UUID id, @Valid @RequestBody RolesRequest request) {
        assignments.replace(Caller.current(), id,
                request.roles().stream().map(r -> new Assignment(r.role(), r.branchId())).toList());
    }

    @GetMapping("/v1/employees")
    List<Employee> employees() {
        return employees.visibleTo(Caller.current());
    }

    @PostMapping("/v1/employees")
    @ResponseStatus(HttpStatus.CREATED)
    Added add(@Valid @RequestBody AddRequest r) {
        return employees.add(Caller.current(), new NewEmployee(r.fullName(), r.phone(), r.email(), r.employmentType(),
                r.startDate(), r.role(), r.branchId()));
    }

    @PutMapping("/v1/employees/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void change(@PathVariable UUID id, @Valid @RequestBody ChangeRequest r) {
        employees.change(Caller.current(), id, new Change(r.fullName(), r.phone(), r.email(), r.employmentType(), r.role(), r.branchId()));
    }

    @PostMapping("/v1/employees/{id}/leave")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void leave(@PathVariable UUID id, @Valid @RequestBody LeaveRequest request) {
        employees.leave(Caller.current(), id, request.lastDay());
    }

    /** Mã chỉ hiện trong câu trả lời này, sau đó không xem lại được. */
    @PostMapping("/v1/employees/{id}/pin")
    NewPin newPin(@PathVariable UUID id) {
        return new NewPin(employees.newPin(Caller.current(), id));
    }

    @PostMapping("/v1/employees/{id}/password")
    NewPassword resetPassword(@PathVariable UUID id) {
        return new NewPassword(employees.resetPassword(Caller.current(), id));
    }
}
