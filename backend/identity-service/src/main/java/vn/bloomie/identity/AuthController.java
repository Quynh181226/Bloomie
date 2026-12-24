package vn.bloomie.identity;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.identity.Sessions.TokenPair;

@RestController
@RequestMapping("/v1/auth")
class AuthController {
    record LoginRequest(@NotBlank @Size(max = 120) String login, @NotBlank @Size(max = 128) String password,
                        @NotNull Client client) {}

    record RefreshRequest(@NotBlank @Size(max = 200) String refreshToken) {}

    record ForgotRequest(@NotBlank @Email @Size(max = 120) String email) {}

    record CodeSent(long expiresIn, long resendAfter) {}

    record ResetRequest(@NotBlank @Email @Size(max = 120) String email, @NotNull @Pattern(regexp = "\\d{6}") String code,
                        @NotNull @Size(max = 128) String newPassword, @NotNull Client client) {}

    private final Login login;
    private final Sessions sessions;
    private final Passwords passwords;

    AuthController(Login login, Sessions sessions, Passwords passwords) {
        this.login = login;
        this.sessions = sessions;
        this.passwords = passwords;
    }

    @PostMapping("/login")
    TokenPair login(@Valid @RequestBody LoginRequest request) {
        return login.login(request.login(), request.password(), request.client());
    }

    @PostMapping("/refresh")
    TokenPair refresh(@Valid @RequestBody RefreshRequest request) {
        return sessions.refresh(request.refreshToken());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@Valid @RequestBody RefreshRequest request) {
        sessions.end(request.refreshToken());
    }

    @PostMapping("/password/forgot")
    @ResponseStatus(HttpStatus.ACCEPTED)
    CodeSent forgot(@Valid @RequestBody ForgotRequest request) {
        passwords.sendCode(request.email());
        return new CodeSent(Passwords.CODE_LIFE.toSeconds(), Passwords.RESEND_WAIT.toSeconds());
    }

    @PostMapping("/password/reset")
    TokenPair reset(@Valid @RequestBody ResetRequest request) {
        return passwords.reset(request.email(), request.code(), request.newPassword(), request.client());
    }
}
