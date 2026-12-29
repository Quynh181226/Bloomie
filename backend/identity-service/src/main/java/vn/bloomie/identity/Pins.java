package vn.bloomie.identity;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import com.fasterxml.jackson.annotation.JsonInclude;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import vn.bloomie.identity.Terminals.Terminal;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.BloomieJwt;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;
import vn.bloomie.security.Role;
import vn.bloomie.security.TokenUse;

/** Mã PIN 6 số: máy cấp, không ai trùng ai, chỉ cần PIN là biết người nào (D-078). */
@Service
class Pins {
    enum Purpose { SELL, TASKS, ATTENDANCE, MANAGER_APPROVAL }

    private static final Duration IDLE = Duration.ofMinutes(15);
    private static final Duration APPROVAL = Duration.ofMinutes(2);
    /** Giả định của bản đầu. Chỉ để chặn dò mã bằng script; qua một phút là nhập lại được. */
    private static final int WRONG_PER_MINUTE = 10;

    private record Person(UUID userId, UUID employeeId, String code, String name) {}

    private record Target(UUID employeeId, UUID userId, UUID branchId) {}

    /** @param role chức vụ hiện trên thẻ chấm công W-03, không phải quyền của phiên */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record KioskSession(String kioskSessionToken, String approvalToken, UUID employeeId, String employeeCode,
                        String name, Role role, Instant expiresAt) {}

    private final JdbcClient db;
    private final Accounts accounts;
    private final Login login;
    private final Terminals terminals;
    private final Tokens tokens;
    private final KeyedHash keyedHash;
    private final AuditLog audit;
    private final Clock clock;
    private final Map<UUID, Deque<Instant>> wrongPins = new ConcurrentHashMap<>();

    Pins(JdbcClient db, Accounts accounts, Login login, Terminals terminals, Tokens tokens, KeyedHash keyedHash,
         AuditLog audit, Clock clock) {
        this.db = db;
        this.accounts = accounts;
        this.login = login;
        this.terminals = terminals;
        this.tokens = tokens;
        this.keyedHash = keyedHash;
        this.audit = audit;
        this.clock = clock;
    }

    /** M-60: tự lấy mã mới, phải nhập mật khẩu. */
    String issueOwn(UUID userId, String password) {
        login.verify(accounts.byId(userId).orElseThrow(), password);
        return issue(userId, target("e.user_id", userId));
    }

    /** W-70: cấp giúp người khác. Employees đã kiểm người gọi có quyền. */
    String issueFor(UUID actorId, UUID employeeId) {
        return issue(actorId, target("e.id", employeeId));
    }

    private Target target(String column, UUID id) {
        return db.sql("""
                SELECT e.id AS employee_id, e.user_id, e.branch_id
                FROM employee e WHERE e.status = 'working' AND %s = ?""".formatted(column))
                .param(id).query(Target.class).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy nhân viên."));
    }

    private String issue(UUID actorId, Target target) {
        for (var attempt = 0; attempt < 50; attempt++) {
            var pin = Tokens.sixDigits();
            try {
                db.sql("UPDATE employee SET pin_hmac = ? WHERE id = ?").params(keyedHash.pin(pin), target.employeeId()).update();
            } catch (DuplicateKeyException taken) {
                continue;
            }
            audit.add(target.branchId(), actorId, "employee", target.employeeId(), "PIN_ISSUED", null, null);
            return pin;
        }
        throw new IllegalStateException("No free PIN found");
    }

    KioskSession open(Caller device, String pin, Purpose purpose) {
        device.requireUse(TokenUse.DEVICE);
        var terminal = terminals.of(device);
        slowDownGuessing(terminal.id());
        var person = db.sql("""
                SELECT u.id AS user_id, e.id AS employee_id, e.code, e.full_name AS name
                FROM employee e JOIN app_user u ON u.id = e.user_id
                WHERE e.pin_hmac = ? AND e.status = 'working' AND u.status = 'active' AND u.store_id = ?""")
                .params(keyedHash.pin(pin), terminal.storeId()).query(Person.class).optional().orElseThrow(() -> {
                    rememberWrong(terminal.id());
                    return new ApiException(HttpStatus.UNAUTHORIZED, "PIN_WRONG", "Mã chưa đúng, bạn nhập lại nhé.");
                });
        return purpose == Purpose.MANAGER_APPROVAL ? approve(person, terminal) : openSession(person, terminal, purpose);
    }

    /** App gọi khi người dùng còn thao tác. Không gọi trong 15 phút thì phiên tự hết. */
    KioskSession renew(Caller kiosk) {
        kiosk.requireUse(TokenUse.KIOSK);
        var terminal = terminals.of(kiosk);
        var person = db.sql("""
                SELECT u.id AS user_id, e.id AS employee_id, e.code, e.full_name AS name
                FROM employee e JOIN app_user u ON u.id = e.user_id
                WHERE e.id = ? AND e.status = 'working' AND u.status = 'active'""")
                .param(kiosk.employeeId()).query(Person.class).optional().orElseThrow(Caller::forbidden);
        return openSession(person, terminal, Purpose.valueOf(kiosk.purpose()));
    }

    private KioskSession openSession(Person person, Terminal terminal, Purpose purpose) {
        if (purpose == Purpose.SELL && !"STORE".equals(terminal.branchKind())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NO_SALES_COUNTER", "Kho tổng không có quầy bán hàng.");
        }
        if (purpose == Purpose.ATTENDANCE && !terminal.canClockIn()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NO_CLOCK_IN", "Máy này không dùng để chấm công.");
        }
        // Người được xếp ca ở nơi khác vẫn làm được ở đó (Q2), nên ở đây chỉ hỏi có vai trò làm việc này không.
        // Có ca hôm nay hay chưa thì commerce và workforce kiểm.
        var grants = accounts.grants(person.userId());
        var worksShifts = grants.stream().anyMatch(g -> g.role() != Role.OWNER);
        if (!worksShifts) throw Caller.forbidden();
        // Phiên PIN chỉ có quyền Nhân viên tại nơi đặt máy, kể cả khi người nhập là Quản lý.
        var roles = Map.of(Role.STAFF.name(), List.of(terminal.branchId().toString()));
        var token = tokens.sign(TokenUse.KIOSK.claim(), person.userId(), IDLE, c -> c
                .claim(BloomieJwt.ROLES, roles)
                .claim(BloomieJwt.STORE, terminal.storeId().toString())
                .claim(BloomieJwt.EMPLOYEE, person.employeeId().toString())
                .claim(BloomieJwt.TERMINAL, terminal.id().toString())
                .claim(BloomieJwt.BRANCH, terminal.branchId().toString())
                .claim(BloomieJwt.PURPOSE, purpose.name()));
        var role = grants.stream().anyMatch(g -> g.role() == Role.MANAGER) ? Role.MANAGER : Role.STAFF;
        return new KioskSession(token, null, person.employeeId(), person.code(), person.name(), role, clock.instant().plus(IDLE));
    }

    /** Mã duyệt có `jti` riêng; service nhận mã phải ghi lại `jti` để mỗi mã chỉ dùng một lần. */
    private KioskSession approve(Person person, Terminal terminal) {
        var roles = new EnumMap<Role, Set<UUID>>(accounts.grants(person.userId()).stream().collect(Collectors.groupingBy(
                Accounts.Grant::role, () -> new EnumMap<>(Role.class), Collectors.mapping(Accounts.Grant::branchId, Collectors.toSet()))));
        new Caller(person.userId(), TokenUse.USER, roles, null, null, null, null)
                .require(Permission.DISCOUNT_APPROVAL, Action.APPROVE, terminal.branchId());
        var token = tokens.sign("approval", person.userId(), APPROVAL, c -> c
                .claim(BloomieJwt.EMPLOYEE, person.employeeId().toString())
                .claim(BloomieJwt.TERMINAL, terminal.id().toString())
                .claim(BloomieJwt.BRANCH, terminal.branchId().toString()));
        return new KioskSession(null, token, person.employeeId(), person.code(), person.name(), null, clock.instant().plus(APPROVAL));
    }

    private void slowDownGuessing(UUID terminalId) {
        var recent = wrongPins.computeIfAbsent(terminalId, id -> new ArrayDeque<>());
        synchronized (recent) {
            var minuteAgo = clock.instant().minusSeconds(60);
            while (!recent.isEmpty() && recent.peekFirst().isBefore(minuteAgo)) recent.removeFirst();
            if (recent.size() >= WRONG_PER_MINUTE) {
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "TOO_MANY_REQUESTS", "Nhập quá nhanh, bạn chờ một phút nhé.");
            }
        }
    }

    private void rememberWrong(UUID terminalId) {
        var recent = wrongPins.get(terminalId);
        synchronized (recent) {
            recent.addLast(clock.instant());
        }
    }
}
