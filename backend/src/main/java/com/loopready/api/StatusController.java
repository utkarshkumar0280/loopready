package com.loopready.api;

import java.time.Instant;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A tiny endpoint the Angular app calls to prove the frontend can reach the backend.
 * Real health (including MongoDB) lives at /actuator/health.
 */
@RestController
@RequestMapping("/api/v1")
public class StatusController {

    private final String appName;

    public StatusController(@Value("${spring.application.name}") String appName) {
        this.appName = appName;
    }

    @GetMapping("/status")
    public StatusResponse status() {
        return new StatusResponse(appName, "UP", Instant.now());
    }

    public record StatusResponse(String service, String status, Instant time) {
    }
}
