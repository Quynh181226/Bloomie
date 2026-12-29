package vn.bloomie.security;

import java.util.Collection;
import java.util.EnumMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

/**
 * Người (hoặc máy quầy) đang gọi API, đọc từ token đã kiểm chữ ký.
 *
 * @param roles      vai trò và những nơi giữ vai trò đó; Chủ thì đi được mọi nơi (Q2)
 * @param branchId   nơi đặt máy quầy, chỉ có với token KIOSK và DEVICE
 * @param employeeId chỉ có với token KIOSK
 * @param purpose    việc xin làm ở máy quầy (SELL, TASKS), chỉ có với token KIOSK
 * @param storeId    doanh nghiệp của người gọi, có với token USER và KIOSK
 */
public record Caller(UUID userId, TokenUse use, Map<Role, Set<UUID>> roles,
                     UUID branchId, UUID terminalId, UUID employeeId, String purpose, UUID storeId) {

    public Caller(UUID userId, TokenUse use, Map<Role, Set<UUID>> roles,
                  UUID branchId, UUID terminalId, UUID employeeId, String purpose) {
        this(userId, use, roles, branchId, terminalId, employeeId, purpose, null);
    }

    public static Caller current() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof JwtAuthenticationToken token) return from(token.getToken());
        throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Bạn cần đăng nhập.");
    }

    public static Caller from(Jwt jwt) {
        var use = TokenUse.valueOf(jwt.getClaimAsString(BloomieJwt.USE).toUpperCase(java.util.Locale.ROOT));
        var roles = new EnumMap<Role, Set<UUID>>(Role.class);
        Map<String, Object> claimed = jwt.getClaimAsMap(BloomieJwt.ROLES);
        if (claimed != null) {
            claimed.forEach((role, branches) -> roles.put(Role.valueOf(role), ((Collection<?>) branches).stream()
                    .map(b -> UUID.fromString(b.toString())).collect(Collectors.toUnmodifiableSet())));
        }
        return new Caller(use == TokenUse.DEVICE ? null : UUID.fromString(jwt.getSubject()), use, roles,
                uuid(jwt, BloomieJwt.BRANCH), uuid(jwt, BloomieJwt.TERMINAL), uuid(jwt, BloomieJwt.EMPLOYEE),
                jwt.getClaimAsString(BloomieJwt.PURPOSE), uuid(jwt, BloomieJwt.STORE));
    }

    private static UUID uuid(Jwt jwt, String claim) {
        var value = jwt.getClaimAsString(claim);
        return value == null ? null : UUID.fromString(value);
    }

    /**
     * Có quyền với dữ liệu chung của nơi đó không. Quyền "(m)" không tính ở đây.
     *
     * @param branch null là việc của cả Bloomie, chỉ Chủ có
     */
    public boolean can(Permission permission, Action action, UUID branch) {
        return holds(permission, action, branch, Permission.Scope.ALL);
    }

    /** Như {@link #can}, thêm trường hợp chỉ được làm với dữ liệu của chính mình. */
    public boolean canForUser(Permission permission, Action action, UUID branch, UUID ownerUserId) {
        return can(permission, action, branch)
                || userId != null && userId.equals(ownerUserId) && holds(permission, action, branch, Permission.Scope.OWN);
    }

    /** Mọi nơi mình giữ vai trò. */
    public Set<UUID> branches() {
        return roles.values().stream().flatMap(Set::stream).collect(Collectors.toUnmodifiableSet());
    }

    /** Có quyền ở ít nhất một nơi. Dùng cho dữ liệu chung cả Bloomie như danh mục hàng, Quản lý nơi nào cũng sửa được. */
    public boolean canAnywhere(Permission permission, Action action) {
        return roles.keySet().stream().anyMatch(role -> permission.scope(role, action) == Permission.Scope.ALL);
    }

    public void requireAnywhere(Permission permission, Action action) {
        if (!canAnywhere(permission, action)) throw forbidden();
    }

    /** Token phát trước khi có mục này thì coi như hết hạn, app tự đổi token mới. */
    public UUID requireStore() {
        if (storeId == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Bạn cần đăng nhập.");
        return storeId;
    }

    public void require(Permission permission, Action action, UUID branch) {
        if (!can(permission, action, branch)) throw forbidden();
    }

    public void requireForUser(Permission permission, Action action, UUID branch, UUID ownerUserId) {
        if (!canForUser(permission, action, branch, ownerUserId)) throw forbidden();
    }

    public void requireUse(TokenUse expected) {
        if (use != expected) throw forbidden();
    }

    private boolean holds(Permission permission, Action action, UUID branch, Permission.Scope scope) {
        return roles.entrySet().stream().anyMatch(held ->
                (held.getKey() == Role.OWNER || branch != null && held.getValue().contains(branch))
                        && permission.scope(held.getKey(), action) == scope);
    }

    public static ApiException forbidden() {
        return new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Bạn không có quyền làm việc này.");
    }
}
