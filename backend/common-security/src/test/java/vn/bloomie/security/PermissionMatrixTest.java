package vn.bloomie.security;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Bảng quyền trong code phải giống hệt DOC-16 mà PO đã duyệt. */
class PermissionMatrixTest {
    private static final Path DOC_16 = Path.of("../../docs/03-analysis/permission-matrix.md");

    @Test
    void matchesEveryRowApprovedInDoc16() throws IOException {
        List<String> approved = new ArrayList<>();
        for (var line : Files.readAllLines(DOC_16)) {
            if (!line.matches("\\| \\d+ \\| M\\d\\d .*")) continue;
            var cells = line.split("\\|", -1);
            approved.add(String.join(" / ", cells[1].strip(), cells[5].strip(), cells[6].strip(), cells[7].strip()));
        }
        assertThat(approved).hasSize(70);

        List<String> coded = new ArrayList<>();
        for (var p : Permission.values()) {
            coded.add(String.join(" / ", String.valueOf(p.row()), p.cell(Role.OWNER), p.cell(Role.MANAGER), p.cell(Role.STAFF)));
        }
        assertThat(coded).isEqualTo(approved);
    }
}
