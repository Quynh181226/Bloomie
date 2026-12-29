package vn.bloomie.commerce;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.security.Action;
import vn.bloomie.security.ApiException;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Nhà cung cấp (W-50, FR-PUR-01). Dùng chung cả Bloomie. */
@Service
class Suppliers {
    /** @param active false là đã ngừng hợp tác: không đặt thêm được, đơn và phiếu cũ vẫn giữ */
    record Supplier(UUID id, String name, String contact, String phone, Industry industry, String address, boolean active) {}

    record Details(String name, String contact, String phone, Industry industry, String address) {}

    private final JdbcClient db;

    Suppliers(JdbcClient db) {
        this.db = db;
    }

    List<Supplier> all(Caller caller) {
        caller.requireAnywhere(Permission.SUPPLIER, Action.VIEW);
        return db.sql("SELECT id, name, contact, phone, industry, address, active FROM supplier WHERE store_id = ?")
                .param(caller.requireStore()).query(Supplier.class).list().stream().sorted(Texts.byName(Supplier::name)).toList();
    }

    @Transactional
    UUID add(Caller caller, Details typed) {
        caller.requireAnywhere(Permission.SUPPLIER, Action.CREATE);
        var store = caller.requireStore();
        var name = newName(store, typed.name(), null);
        var id = UUID.randomUUID();
        db.sql("INSERT INTO supplier (id, store_id, name, contact, phone, industry, address) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .params(id, store, name, Texts.tidyOrNull(typed.contact()), Texts.tidyOrNull(typed.phone()),
                        typed.industry().name(), Texts.tidyOrNull(typed.address())).update();
        return id;
    }

    @Transactional
    void change(Caller caller, UUID id, Details typed) {
        caller.requireAnywhere(Permission.SUPPLIER, Action.UPDATE);
        var store = caller.requireStore();
        var name = newName(store, typed.name(), id);
        found(db.sql("UPDATE supplier SET name = ?, contact = ?, phone = ?, industry = ?, address = ? WHERE id = ? AND store_id = ?")
                .params(name, Texts.tidyOrNull(typed.contact()), Texts.tidyOrNull(typed.phone()), typed.industry().name(),
                        Texts.tidyOrNull(typed.address()), id, store).update());
    }

    void setActive(Caller caller, UUID id, boolean active) {
        caller.requireAnywhere(Permission.SUPPLIER, Action.REMOVE);
        found(db.sql("UPDATE supplier SET active = ? WHERE id = ? AND store_id = ?").params(active, id, caller.requireStore()).update());
    }

    /** Nhà cung cấp còn hợp tác, để đặt đơn mới hoặc nhận hàng không có đơn. */
    void requireActive(UUID store, UUID id) {
        var active = db.sql("SELECT active FROM supplier WHERE id = ? AND store_id = ?").params(id, store)
                .query(Boolean.class).optional().orElseThrow(Suppliers::notFound);
        if (!active) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "SUPPLIER_INACTIVE", "Nhà cung cấp này đã ngừng hợp tác.");
        }
    }

    /** Khóa theo doanh nghiệp tới hết giao dịch, để hai người lưu cùng lúc không tạo hai tên giống nhau. */
    private String newName(UUID store, String typed, UUID self) {
        var name = Texts.tidy(typed);
        db.sql("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))").param(store.toString()).query((rs, i) -> true).single();
        db.sql("SELECT id, name FROM supplier WHERE store_id = ?").param(store).query(Categories.Brand.class).list().stream()
                .filter(other -> !other.id().equals(self) && Texts.same(other.name(), name)).findFirst()
                .ifPresent(other -> {
                    throw new ApiException(HttpStatus.CONFLICT, "NAME_TAKEN", "Đã có “" + other.name() + "”.");
                });
        return name;
    }

    private static void found(int changed) {
        if (changed == 0) throw notFound();
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy nhà cung cấp.");
    }
}
