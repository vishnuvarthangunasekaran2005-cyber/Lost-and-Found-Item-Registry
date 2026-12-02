package com.refind;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class ReFindApplication {

    public static void main(String[] args) {
        SpringApplication.run(ReFindApplication.class, args);
    }
}
