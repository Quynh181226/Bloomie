package vn.bloomie.identity;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.identity.Settings.Change;
import vn.bloomie.identity.Settings.Holiday;
import vn.bloomie.security.Caller;

/** Cài đặt chung (W-98, ngày lễ và đổi trả của W-99). */
@RestController
@RequestMapping("/v1/settings")
class SettingsController {
    record ChangeRequest(@Size(max = 50) Map<String, Object> values, @Size(max = 120) String shopName,
                         @Size(max = 50) Map<UUID, @Size(max = 255) String> addresses) {}

    record HolidayRequest(@NotBlank @Size(max = 120) String name, @NotNull LocalDate from, @NotNull LocalDate to,
                          @NotNull @Max(9999) Integer rate) {
        Holiday as(UUID id) {
            return new Holiday(id, name.strip(), from, to, rate);
        }
    }

    private final Settings settings;

    SettingsController(Settings settings) {
        this.settings = settings;
    }

    @GetMapping
    Settings.View view() {
        return settings.view(Caller.current());
    }

    @PatchMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void change(@Valid @RequestBody ChangeRequest r) {
        settings.change(Caller.current(), new Change(r.values(), r.shopName(), r.addresses()));
    }

    @PostMapping("/holidays")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, UUID> addHoliday(@Valid @RequestBody HolidayRequest request) {
        return Map.of("id", settings.addHoliday(Caller.current(), request.as(UUID.randomUUID())));
    }

    @PutMapping("/holidays/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeHoliday(@PathVariable UUID id, @Valid @RequestBody HolidayRequest request) {
        settings.changeHoliday(Caller.current(), request.as(id));
    }
}
