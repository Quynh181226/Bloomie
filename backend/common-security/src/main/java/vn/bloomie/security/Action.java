package vn.bloomie.security;

/** Thao tác trong bảng quyền DOC-16, kèm ký hiệu dùng ở đó. */
public enum Action {
    VIEW("X"), CREATE("T"), UPDATE("S"), REMOVE("Ẩ"), APPROVE("D");

    final String symbol;

    Action(String symbol) {
        this.symbol = symbol;
    }
}
