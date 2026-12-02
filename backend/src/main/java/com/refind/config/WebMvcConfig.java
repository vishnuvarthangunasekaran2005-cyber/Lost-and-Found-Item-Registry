package com.refind.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final String localUploadDir;

    public WebMvcConfig(@Value("${refind.storage.local-dir:./uploads}") String localUploadDir) {
        this.localUploadDir = localUploadDir;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path uploadPath = Paths.get(localUploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(uploadPath);
        } catch (IOException ignored) {
        }
        String uri = uploadPath.toUri().toString();
        if (!uri.endsWith("/")) {
            uri = uri + "/";
        }
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uri);
    }
}
