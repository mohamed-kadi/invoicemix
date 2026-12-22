package com.invoicecombinationfinder.backend.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.time.Clock;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.Semaphore;

/** Per-process admission for synchronous API handlers. No forwarded headers are trusted here. */
final class ApiAdmission implements HandlerInterceptor {
    private static final int MAX_CLIENTS = 10_000;
    private final int limit;
    private final Semaphore slots;
    private final Clock clock;
    private final Map<String, Integer> counts = new HashMap<>();
    private long window;

    ApiAdmission(int limit, int concurrent, Clock clock) {
        if (limit < 1 || concurrent < 1) throw new IllegalArgumentException("API limits must be positive.");
        this.limit = limit;
        this.slots = new Semaphore(concurrent);
        this.clock = clock;
    }

    private synchronized boolean admit(String client, long minute) {
        if (window != minute) {
            window = minute;
            counts.clear();
        }
        int count = counts.getOrDefault(client, 0);
        if (count >= limit || (count == 0 && counts.size() >= MAX_CLIENTS)) return false;
        counts.put(client, count + 1);
        return true;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws IOException {
        if (!"POST".equals(request.getMethod())) return true;
        long seconds = clock.instant().getEpochSecond();
        boolean allowed = admit(request.getRemoteAddr(), seconds / 60);
        if (allowed && slots.tryAcquire()) return true;
        long retry = allowed ? 1 : 60 - seconds % 60;
        response.setStatus(429);
        response.setHeader("Retry-After", Long.toString(retry));
        response.setContentType("application/json");
        response.getWriter().write("{\"message\":\"Too many requests. Retry in " + retry + " seconds.\"}");
        return false;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception e) {
        if ("POST".equals(request.getMethod())) slots.release();
    }
}
