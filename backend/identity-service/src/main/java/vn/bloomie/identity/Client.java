package vn.bloomie.identity;

import java.time.Duration;

/** Nơi đăng nhập và thời hạn phiên (NFR-07). */
enum Client {
    ADMIN_WEB(Duration.ofHours(8)),
    STAFF_APP(Duration.ofDays(30));

    final Duration sessionLength;

    Client(Duration sessionLength) {
        this.sessionLength = sessionLength;
    }
}
