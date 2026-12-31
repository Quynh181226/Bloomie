package vn.bloomie.commerce;

import java.util.ArrayList;
import java.util.List;

/** Tiền hoàn theo BR-37, giống `refundOf` trong returns.ts của website. */
final class Refunds {
    /** @param paid tiền thật đã trả cho cả dòng, sau mọi khoản giảm */
    record Line(long price, int qty, long paid) {}

    /** @param fault lỗi của cửa hàng, nên không làm mất mức của mã giảm */
    record Back(int line, int qty, boolean fault) {}

    private Refunds() {}

    /**
     * Tiền đã trả cả đơn trừ tiền của phần khách giữ lại.
     *
     * @param min   tiền hàng tối thiểu để mã giảm còn hiệu lực
     * @param backs mọi món đã trả, kể cả các lần trước
     */
    static long total(List<Line> lines, long min, List<Back> backs) {
        long paid = 0, kept = 0, counted = 0;
        var left = new ArrayList<Integer>();
        for (var i = 0; i < lines.size(); i++) {
            var line = lines.get(i);
            var index = i;
            var back = backs.stream().filter(b -> b.line() == index).mapToInt(Back::qty).sum();
            var fault = backs.stream().filter(b -> b.line() == index && b.fault()).mapToInt(Back::qty).sum();
            left.add(line.qty() - back);
            counted += line.price() * (line.qty() - back + fault);
            paid += line.paid();
        }
        var lostPromo = backs.stream().anyMatch(b -> !b.fault() && b.qty() > 0) && counted < min;
        for (var i = 0; i < lines.size(); i++) {
            var line = lines.get(i);
            var share = line.price() * line.qty() - line.paid();
            var off = lostPromo ? 0 : left.get(i) == line.qty() ? share : round(share * left.get(i), line.qty());
            kept += line.price() * left.get(i) - off;
        }
        return Math.clamp(paid - kept, 0, paid);
    }

    /** Chia tiền giảm cho từng dòng theo giá, làm tròn tới 100đ. Dòng cuối nhận phần còn lại. */
    static List<Long> share(List<Long> amounts, long discount) {
        var sum = amounts.stream().mapToLong(Long::longValue).sum();
        var last = -1;
        for (var i = 0; i < amounts.size(); i++) if (amounts.get(i) > 0) last = i;
        var shares = new ArrayList<Long>();
        var rest = discount;
        for (var i = 0; i < amounts.size(); i++) {
            var off = i == last ? rest : amounts.get(i) == 0 ? 0 : Math.min(rest, round(discount * amounts.get(i), sum));
            rest -= off;
            shares.add(off);
        }
        // Làm tròn có thể đẩy một dòng giá lẻ vượt quá giá của nó, phần vượt chuyển sang dòng còn chỗ.
        rest = 0;
        for (var i = 0; i < amounts.size(); i++) {
            rest += Math.max(0, shares.get(i) - amounts.get(i));
            shares.set(i, Math.min(shares.get(i), amounts.get(i)));
        }
        for (var i = 0; i < amounts.size() && rest > 0; i++) {
            var more = Math.min(rest, amounts.get(i) - shares.get(i));
            shares.set(i, shares.get(i) + more);
            rest -= more;
        }
        return shares;
    }

    /** Chia rồi làm tròn tới 100đ, nửa thì lên. */
    static long round(long amount, long by) {
        return Math.floorDiv(2 * amount + 100 * by, 200 * by) * 100;
    }
}
