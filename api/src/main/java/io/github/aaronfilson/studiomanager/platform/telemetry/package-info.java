/**
 * Application-level OpenTelemetry spans and tenant attributes, shared across feature modules while
 * keeping vendor-neutral OTLP and Azure Application Insights export behind one SDK (ADR 13).
 */
@NullMarked
package io.github.aaronfilson.studiomanager.platform.telemetry;

import org.jspecify.annotations.NullMarked;
