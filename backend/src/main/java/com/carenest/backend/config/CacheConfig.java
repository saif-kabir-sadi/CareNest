package com.carenest.backend.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

@Configuration
public class CacheConfig {

    public static final String HOSPITALS_CACHE = "hospitals";
    public static final String HOSPITAL_DETAIL_CACHE = "hospitalDetail";
    public static final String DOCTORS_CACHE = "doctors";
    public static final String SCHEDULES_CACHE = "doctorSchedules";

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager(
                HOSPITALS_CACHE,
                HOSPITAL_DETAIL_CACHE,
                DOCTORS_CACHE,
                SCHEDULES_CACHE
        );
        cacheManager.setCaffeine(
                Caffeine.newBuilder()
                        .maximumSize(1000)
                        .expireAfterWrite(5, TimeUnit.MINUTES)
                        .recordStats()
        );
        return cacheManager;
    }
}
