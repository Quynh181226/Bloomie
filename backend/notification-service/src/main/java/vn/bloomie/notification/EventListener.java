package vn.bloomie.notification;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import vn.bloomie.events.Event;

/** Nhận sự kiện của workforce-service. Lỗi thì thử 5 lần (application.yml), vẫn lỗi thì để riêng ở hàng đợi lỗi (ADR-003 mục 6). */
@Configuration
class EventListener {
    static final String QUEUE = "notification.events";
    private static final String DEAD = QUEUE + ".dead";

    private final Inbox inbox;
    private final ObjectMapper json;

    EventListener(Inbox inbox, ObjectMapper json) {
        this.inbox = inbox;
        this.json = json;
    }

    @Bean
    static Queue notificationEvents() {
        return QueueBuilder.durable(QUEUE).deadLetterExchange("").deadLetterRoutingKey(DEAD).build();
    }

    @Bean
    static Queue notificationEventsDead() {
        return QueueBuilder.durable(DEAD).build();
    }

    @Bean
    static Binding notificationEventsBinding(Queue notificationEvents, TopicExchange bloomieEvents) {
        return BindingBuilder.bind(notificationEvents).to(bloomieEvents).with("workforce.#");
    }

    @RabbitListener(queues = QUEUE)
    void receive(Message message) throws IOException {
        inbox.receive(json.readValue(message.getBody(), Event.class));
    }
}
