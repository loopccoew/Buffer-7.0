package com.shaderoute;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * ShadeRoute Backend Application.
 * 
 * A smart pedestrian navigation system that recommends healthier walking routes
 * based on shortest distance, heat exposure, shade availability, pollution, and tree density.
 * 
 * Runs on http://localhost:8080/api
 */
@SpringBootApplication
public class ShadeRouteApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShadeRouteApplication.class, args);
    }
}
