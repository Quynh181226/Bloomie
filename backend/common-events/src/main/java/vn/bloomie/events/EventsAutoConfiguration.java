package vn.bloomie.events;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.amqp.RabbitAutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.jdbc.JdbcClientAutoConfiguration;
import org.springframework.boot.autoconfigure.transaction.TransactionAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.transaction.support.TransactionTemplate;

/** Service nào phát sự kiện thì khai `bloomie.events.source` là tên của nó, service chỉ nhận thì để trống. */
@AutoConfiguration(after = {RabbitAutoConfiguration.class, JdbcClientAutoConfiguration.class, TransactionAutoConfiguration.class})
public class EventsAutoConfiguration {
    @Bean
    TopicExchange bloomieEvents() {
        return new TopicExchange(Event.EXCHANGE);
    }

    @Configuration(proxyBeanMethods = false)
    @EnableScheduling
    @ConditionalOnProperty("bloomie.events.source")
    static class Sending {
        @Bean
        OutboxRelay outboxRelay(JdbcClient db, TransactionTemplate transaction, RabbitTemplate broker, ObjectMapper json,
                                @Value("${bloomie.events.source}") String source) {
            return new OutboxRelay(db, transaction, broker, json, source);
        }
    }
}
