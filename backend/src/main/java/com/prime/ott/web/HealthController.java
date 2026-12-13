package com.prime.ott.web;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping
    public HealthStatus health() {
        jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        return new HealthStatus("ok", "postgres");
    }

    public record HealthStatus(String status, String database) {
    }
}
