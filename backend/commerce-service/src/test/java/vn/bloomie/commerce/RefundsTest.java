package vn.bloomie.commerce;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import vn.bloomie.commerce.Refunds.Back;
import vn.bloomie.commerce.Refunds.Line;

/** Các ví dụ của docs/03-analysis/returns-and-refunds.md mục 2, giống returns.test.ts. R-07, R-08 chỉ có ở quầy, làm cùng T080. */
class RefundsTest {
    private static final Line SHIRT = new Line(349_000, 1, 349_000), CREAM = new Line(289_000, 1, 289_000);
    /** Mã giảm 10% cho đơn từ 500.000đ. */
    private static final Line SHIRT_OFF = new Line(349_000, 1, 314_100), CREAM_OFF = new Line(289_000, 1, 260_100),
            DRESS_OFF = new Line(459_000, 1, 413_100), LIPSTICK_OFF = new Line(199_000, 1, 179_100);

    static Stream<Arguments> cases() {
        return Stream.of(
                Arguments.of("R-01 không giảm", List.of(SHIRT, CREAM), 0, List.of(back(0)), 349_000),
                Arguments.of("R-02 túi giảm riêng", List.of(new Line(459_000, 1, 419_000), new Line(199_000, 2, 398_000)), 0, List.of(back(0)), 419_000),
                Arguments.of("R-03 còn đủ mức", List.of(SHIRT_OFF, DRESS_OFF, LIPSTICK_OFF), 500_000, List.of(back(0)), 314_100),
                Arguments.of("R-04 tụt dưới mức", List.of(SHIRT_OFF, CREAM_OFF), 500_000, List.of(back(1)), 225_200),
                Arguments.of("R-05 hàng hỏng", List.of(SHIRT_OFF, CREAM_OFF), 500_000, List.of(new Back(1, 1, true)), 260_100),
                Arguments.of("R-06 giảm thẳng cả đơn", List.of(new Line(349_000, 1, 321_600), new Line(289_000, 1, 266_400)), 0, List.of(back(0)), 321_600),
                Arguments.of("R-09 trả hết", List.of(SHIRT_OFF, CREAM_OFF), 500_000, List.of(back(0), back(1)), 574_200));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("cases")
    void refundsMatchTheAgreedExamples(String name, List<Line> lines, long min, List<Back> backs, long refund) {
        assertEquals(refund, Refunds.total(lines, min, backs));
    }

    /** FR-POS-05: không dòng nào bị giảm quá giá của nó, kể cả khi giá lẻ dưới 100đ. */
    @Test
    void aShareIsNeverMoreThanItsLine() {
        assertEquals(List.of(140L, 140L), Refunds.share(List.of(140L, 140L), 280));
        assertEquals(List.of(150L, 150L), Refunds.share(List.of(150L, 150L), 300));
    }

    /** 50.000đ giảm cả đơn ở R-06 chia 27.400 cho áo, 22.600 cho kem. */
    @Test
    void theDiscountIsSharedByPrice() {
        assertEquals(List.of(27_400L, 22_600L), Refunds.share(List.of(349_000L, 289_000L), 50_000));
    }

    private static Back back(int line) {
        return new Back(line, 1, false);
    }
}
