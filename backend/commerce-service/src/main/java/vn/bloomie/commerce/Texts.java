package vn.bloomie.commerce;

import java.text.Collator;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.Locale;
import java.util.function.Function;

/** Gọn chữ người dùng gõ, giống `tidy` trong rules.ts của app. */
final class Texts {
    private Texts() {}

    static String tidy(String text) {
        return Normalizer.normalize(text, Normalizer.Form.NFC).strip().replaceAll("\\s+", " ");
    }

    /** Ô để trống coi như không có. */
    static String tidyOrNull(String text) {
        return text == null || text.isBlank() ? null : tidy(text);
    }

    /** 05/02/2027 */
    static String date(LocalDate date) {
        return date.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    }

    static boolean same(String a, String b) {
        return a.toLowerCase(Locale.ROOT).equals(b.toLowerCase(Locale.ROOT));
    }

    /** Thứ tự chữ cái tiếng Việt. */
    static <T> Comparator<T> byName(Function<T, String> name) {
        return Comparator.comparing(name, Collator.getInstance(Locale.of("vi")));
    }
}
