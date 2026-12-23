package com.tripcraft.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.core.env.Environment;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    @Bean
    ApplicationRunner mongoConfigCheck(Environment environment) {
        return args -> {
            String uri = environment.getProperty("spring.data.mongodb.uri");

            System.out.println("========== MONGODB CONFIG CHECK ==========");
            System.out.println("URI property exists: " + (uri != null && !uri.isBlank()));
            System.out.println("URI uses Atlas: " +
                (uri != null && uri.startsWith("mongodb+srv://")));
            System.out.println("==========================================");
        };
    }
}