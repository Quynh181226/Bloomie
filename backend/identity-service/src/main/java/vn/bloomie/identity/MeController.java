package vn.bloomie.identity;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.identity.Accounts.Grant;
import vn.bloomie.identity.Accounts.Place;
import vn.bloomie.identity.Sessions.TokenPair;
import vn.bloomie.security.Caller;
import vn.bloomie.security.TokenUse;

/** Tài khoản của chính người đang đăng nhập (M-60). */
@RestController
@RequestMapping("/v1/me")
class MeController {
    record Me(UUID id, String name, String employeeCode, String phone, String email, List<Grant> roles,
              List<Place> places, boolean mustSetPassword) {}

    record ChangeRequest(@NotBlank @Size(max = 128) String currentPassword, @NotNull @Size(max = 128) String newPassword,
                         @NotNull Client client) {}

    record PinRequest(@NotBlank @Size(max = 128) String password) {}

    record NewPin(String pin) {}

    private final Accounts accounts;
    private final Passwords passwords;
    private final Pins pins;

    MeController(Accounts accounts, Passwords passwords, Pins pins) {
        this.accounts = accounts;
        this.passwords = passwords;
        this.pins = pins;
    }

    @GetMapping
    Me me() {
        var profile = accounts.profile(signedInUser());
        return new Me(profile.id(), profile.name(), profile.employeeCode(), profile.phone(), profile.email(),
                accounts.grants(profile.id()), accounts.places(profile.id()), profile.mustSetPassword());
    }

    /** Đổi xong thì mọi phiên cũ dừng, máy đang dùng nhận phiên mới. */
    @PutMapping("/password")
    TokenPair changePassword(@Valid @RequestBody ChangeRequest request) {
        return passwords.change(signedInUser(), request.currentPassword(), request.newPassword(), request.client());
    }

    /** Lấy mã PIN mới, mã cũ hết dùng ngay. Mã chỉ hiện trong câu trả lời này. */
    @PostMapping("/pin")
    NewPin newPin(@Valid @RequestBody PinRequest request) {
        var user = signedInUser();
        if (accounts.profile(user).mustSetPassword()) throw Caller.forbidden();
        return new NewPin(pins.issueOwn(user, request.password()));
    }

    /** Phiên PIN ở máy quầy không vào được phần tài khoản riêng. */
    private static UUID signedInUser() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.USER);
        return caller.userId();
    }
}
