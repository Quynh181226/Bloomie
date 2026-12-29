package vn.bloomie.workforce;

/**
 * Mức trong Cài đặt dùng khi chấm công, identity-service giữ.
 *
 * @param lateGraceMin muộn, về sớm trong mức này thì bỏ qua
 * @param earlyMin     được vào ca sớm nhất bao nhiêu phút
 * @param lateCount    muộn tới lần này trong tháng thì báo Quản lý
 */
record AttendanceRules(int lateGraceMin, int earlyMin, int lateCount, int photoDays, boolean takePhoto) {}
