package com.prime.ott.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

@Configuration
public class NeonDataSourceConfig {

    @Bean
    public DataSource dataSource(@Value("${DATABASE_URL}") String databaseUrl) {
        String normalizedUrl = databaseUrl.strip();
        if (normalizedUrl.startsWith("\"") && normalizedUrl.endsWith("\"")) {
            normalizedUrl = normalizedUrl.substring(1, normalizedUrl.length() - 1);
        }

        URI neonUri = URI.create(normalizedUrl);
        String rawUserInfo = neonUri.getRawUserInfo();
        int credentialSeparator = rawUserInfo == null ? -1 : rawUserInfo.indexOf(':');
        if (credentialSeparator < 0 || neonUri.getHost() == null || neonUri.getRawPath() == null) {
            throw new IllegalArgumentException(
                    "DATABASE_URL must be a valid Neon Postgres URL with credentials");
        }

        String username = URLDecoder.decode(
                rawUserInfo.substring(0, credentialSeparator), StandardCharsets.UTF_8);
        String password = URLDecoder.decode(
                rawUserInfo.substring(credentialSeparator + 1), StandardCharsets.UTF_8);
        String jdbcUrl = "jdbc:postgresql://" + neonUri.getHost()
                + (neonUri.getPort() > 0 ? ":" + neonUri.getPort() : "")
                + neonUri.getRawPath()
                + (neonUri.getRawQuery() == null ? "" : "?" + neonUri.getRawQuery());

        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(jdbcUrl);
        config.setUsername(username);
        config.setPassword(password);
        config.setMaximumPoolSize(10);
        config.setPoolName("neon-pool");
        return new HikariDataSource(config);
    }
}
