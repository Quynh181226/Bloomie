package vn.bloomie.notification;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.security.Caller;
import vn.bloomie.security.TokenUse;

/** Ai cũng chỉ xem được thông báo của mình, nên chỉ cần biết đang là ai. */
@RestController
@RequestMapping("/v1/notifications")
class InboxController {
    private final Inbox inbox;

    InboxController(Inbox inbox) {
        this.inbox = inbox;
    }

    @GetMapping
    Inbox.Mine mine() {
        return inbox.of(me());
    }

    @PostMapping("/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void read(@PathVariable UUID id) {
        inbox.read(me(), id);
    }

    private static UUID me() {
        var caller = Caller.current();
        caller.requireUse(TokenUse.USER);
        return caller.userId();
    }
}
