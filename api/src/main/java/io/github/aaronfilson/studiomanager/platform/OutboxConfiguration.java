package io.github.aaronfilson.studiomanager.platform;

import io.opentelemetry.context.Context;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.task.TaskDecorator;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Turns on asynchronous event listeners. Without it an {@code @ApplicationModuleListener} would run
 * on the request's thread after commit, so a slow email provider would hold up the response.
 */
@Configuration
@EnableAsync
class OutboxConfiguration {

  /**
   * Carries the active OpenTelemetry trace context onto virtual threads spawned for {@code @Async}
   * outbox, webhook, and invoice-reading tasks so post-commit deliveries appear in the caller's
   * trace waterfall.
   */
  @Bean
  TaskDecorator otelContextTaskDecorator() {
    return runnable -> {
      Context context = Context.current();
      return context.wrap(runnable);
    };
  }
}
