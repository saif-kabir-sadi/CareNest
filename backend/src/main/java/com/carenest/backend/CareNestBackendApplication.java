package com.carenest.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class CareNestBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(CareNestBackendApplication.class, args);
    }
}
