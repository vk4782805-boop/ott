package com.prime.ott.config;

import com.prime.ott.web.HomeTheatreSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

/**
 * Registers the home theatre realtime endpoint. Origin checks are relaxed to
 * origin patterns because the room is authorised by its short-lived invite
 * code and host token rather than cookies.
 */
@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class HomeTheatreWebSocketConfig implements WebSocketConfigurer {

    private final HomeTheatreSocketHandler homeTheatreSocketHandler;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(homeTheatreSocketHandler, "/api/home-theatre/ws/room")
                .setAllowedOriginPatterns("*");
    }
}
