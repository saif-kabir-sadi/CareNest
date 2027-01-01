package com.carenest.backend.security;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class SignInThrottle {
    private final Cache<String, AtomicInteger> attempts = Caffeine.newBuilder()
            .maximumSize(50_000)
            .expireAfterWrite(Duration.ofMinutes(1))
            .build();

    public void check(String endpoint, String clientAddress, int limit) {
        if (!allow(endpoint, clientAddress, limit)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Try again in a minute");
        }
    }

    public boolean allow(String endpoint, String key, int limit) {
        return attempts.get(endpoint + ":" + key, ignored -> new AtomicInteger()).incrementAndGet() <= limit;
    }
}
