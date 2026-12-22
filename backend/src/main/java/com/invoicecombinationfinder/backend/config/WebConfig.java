package com.invoicecombinationfinder.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.time.Clock;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final String[] origins;
    private final ApiAdmission admission;

    public WebConfig(@Value("${app.api.origins}") String[] origins,
                     @Value("${app.api.requests-per-minute}") int perMinute,
                     @Value("${app.api.max-concurrent}") int concurrent) {
        this.origins = origins;
        admission = new ApiAdmission(perMinute, concurrent, Clock.systemUTC());
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(admission).addPathPatterns("/api/**");
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**").allowedOrigins(origins)
                .allowedMethods("POST", "OPTIONS").allowedHeaders("Content-Type")
                .exposedHeaders("Retry-After");
    }
}
