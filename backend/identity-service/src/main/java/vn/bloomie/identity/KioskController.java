package vn.bloomie.identity;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.identity.Pins.KioskSession;
import vn.bloomie.security.Caller;

@RestController
class KioskController {
    record RegisterRequest(@NotNull UUID branchId, @NotBlank @Size(max = 60) String name, Boolean canClockIn) {}

    record PinRequest(@NotNull @Pattern(regexp = "\\d{6}") String pin, @NotNull Pins.Purpose purpose) {}

    /** @param takePhoto Cài đặt có bật chụp ảnh khi chấm công không */
    record TerminalInfo(UUID id, String name, boolean canClockIn, boolean takePhoto, UUID branchId, String branchName, String branchKind) {}

    private final Terminals terminals;
    private final Pins pins;
    private final Settings settings;
    private final Map<String, Object> publicKeys;

    KioskController(Terminals terminals, Pins pins, Settings settings, RSAKey key) {
        this.terminals = terminals;
        this.pins = pins;
        this.settings = settings;
        this.publicKeys = new JWKSet(key.toPublicJWK()).toJSONObject();
    }

    @PostMapping("/v1/terminals")
    @ResponseStatus(HttpStatus.CREATED)
    Terminals.Registered register(@Valid @RequestBody RegisterRequest request) {
        return terminals.register(Caller.current(), request.branchId(), request.name(), !Boolean.FALSE.equals(request.canClockIn()));
    }

    @GetMapping("/v1/terminals")
    List<Terminals.Listed> inUse() {
        return terminals.visibleTo(Caller.current());
    }

    @PostMapping("/v1/terminals/{id}/revoke")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void revoke(@PathVariable UUID id) {
        terminals.revoke(Caller.current(), id);
    }

    @GetMapping("/v1/kiosk/terminal")
    TerminalInfo terminal() {
        var t = terminals.of(Caller.current());
        return new TerminalInfo(t.id(), t.name(), t.canClockIn(), settings.attendance(t.storeId()).takePhoto(), t.branchId(), t.branchName(),
                t.branchKind());
    }

    /** workforce-service hỏi khi có người chấm công, bằng chính phiên ở máy quầy. */
    @GetMapping("/v1/attendance-rules")
    Settings.AttendanceRules attendanceRules() {
        return settings.attendance(terminals.of(Caller.current()).storeId());
    }

    @PostMapping("/v1/kiosk/pin-sessions")
    KioskSession enterPin(@Valid @RequestBody PinRequest request) {
        return pins.open(Caller.current(), request.pin(), request.purpose());
    }

    @PostMapping("/v1/kiosk/pin-sessions/renew")
    KioskSession renew() {
        return pins.renew(Caller.current());
    }

    /** Hai đường /internal chỉ dùng trong mạng nội bộ. Gateway không chuyển /internal ra ngoài. */
    @PostMapping("/internal/v1/device-sessions")
    Map<String, String> deviceSession(@RequestHeader("X-Device-Token") String deviceToken) {
        return Map.of("token", terminals.openDeviceSession(deviceToken));
    }

    @GetMapping("/internal/v1/jwks")
    Map<String, Object> jwks() {
        return publicKeys;
    }
}
