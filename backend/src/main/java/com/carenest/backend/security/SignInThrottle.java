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
        int count = attempts.get(endpoint + ":" + clientAddress, ignored -> new AtomicInteger()).incrementAndGet();
        if (count > limit) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Try again in a minute");
        }
    }
}
