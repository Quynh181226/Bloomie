package vn.bloomie.security;

import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CallerTest {
    private final UUID store1 = UUID.randomUUID();
    private final UUID store2 = UUID.randomUUID();
    private final UUID me = UUID.randomUUID();
    private final UUID someoneElse = UUID.randomUUID();

    private Caller user(Map<Role, Set<UUID>> roles) {
        return new Caller(me, TokenUse.USER, roles, null, null, null, null);
    }

    @Test
    void ownerReachesEveryBranchEvenOnesNotListed() {
        var owner = user(Map.of(Role.OWNER, Set.of(store1)));
        assertThat(owner.can(Permission.PAYROLL_RUN, Action.VIEW, store2)).isTrue();
    }

    @Test
    void managerReachesOnlyTheirOwnBranch() {
        var manager = user(Map.of(Role.MANAGER, Set.of(store1)));
        assertThat(manager.can(Permission.WEEKLY_SCHEDULE, Action.UPDATE, store1)).isTrue();
        assertThat(manager.can(Permission.WEEKLY_SCHEDULE, Action.UPDATE, store2)).isFalse();
    }

    @Test
    void managerElsewhereIsOnlyStaffHere() {
        var person = user(Map.of(Role.MANAGER, Set.of(store1), Role.STAFF, Set.of(store2)));
        assertThat(person.can(Permission.DISCOUNT_APPROVAL, Action.APPROVE, store1)).isTrue();
        assertThat(person.can(Permission.DISCOUNT_APPROVAL, Action.APPROVE, store2)).isFalse();
        assertThat(person.can(Permission.POS_SALE, Action.CREATE, store2)).isTrue();
    }

    @Test
    void staffSeesOwnPayslipButNotAColleagues() {
        var staff = user(Map.of(Role.STAFF, Set.of(store1)));
        assertThat(staff.canForUser(Permission.PAYSLIP, Action.VIEW, store1, me)).isTrue();
        assertThat(staff.canForUser(Permission.PAYSLIP, Action.VIEW, store1, someoneElse)).isFalse();
        // Quyền "(m)" không bao giờ được coi là quyền với dữ liệu chung.
        assertThat(staff.can(Permission.PAYSLIP, Action.VIEW, store1)).isFalse();
    }

    @Test
    void businessWideWorkBelongsToTheOwnerOnly() {
        // Không nêu nơi nào nghĩa là việc của cả Bloomie.
        assertThat(user(Map.of(Role.OWNER, Set.of(store1))).can(Permission.ACCOUNT, Action.VIEW, null)).isTrue();
        assertThat(user(Map.of(Role.MANAGER, Set.of(store1))).can(Permission.ACCOUNT, Action.VIEW, null)).isFalse();
    }

    /** Danh mục hàng là của chung: Quản lý ở nơi nào cũng sửa được, Nhân viên thì không. */
    @Test
    void sharedDataNeedsTheRoleAtAnyPlace() {
        var manager = user(Map.of(Role.MANAGER, Set.of(store2)));
        assertThat(manager.canAnywhere(Permission.PRODUCT, Action.UPDATE)).isTrue();
        assertThat(manager.canAnywhere(Permission.SALARY_POLICY, Action.UPDATE)).isFalse();
        var staff = user(Map.of(Role.STAFF, Set.of(store1)));
        assertThat(staff.canAnywhere(Permission.PRODUCT, Action.VIEW)).isTrue();
        assertThat(staff.canAnywhere(Permission.PAYSLIP, Action.VIEW)).as("chỉ của mình").isFalse();
        assertThatThrownBy(() -> staff.requireAnywhere(Permission.PRODUCT, Action.UPDATE)).isInstanceOf(ApiException.class);
        assertThat(user(Map.of()).canAnywhere(Permission.PRODUCT, Action.VIEW)).isFalse();
    }

    @Test
    void twoRolesAddUp() {
        var both = user(Map.of(Role.OWNER, Set.of(store1), Role.STAFF, Set.of(store1)));
        assertThat(both.can(Permission.SALARY_POLICY, Action.UPDATE, store1)).isTrue();
        assertThat(both.can(Permission.POS_SALE, Action.CREATE, store1)).isTrue();
    }

    @Test
    void refusalIsA403ThatSaysNothingAboutTheData() {
        var staff = user(Map.of(Role.STAFF, Set.of(store1)));
        assertThatThrownBy(() -> staff.require(Permission.PAYROLL_RUN, Action.VIEW, store1))
                .isInstanceOfSatisfying(ApiException.class, e -> {
                    assertThat(e.status().value()).isEqualTo(403);
                    assertThat(e.code()).isEqualTo("FORBIDDEN");
                });
    }
}
