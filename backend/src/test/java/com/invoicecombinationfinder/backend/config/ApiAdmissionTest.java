package com.invoicecombinationfinder.backend.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import java.time.Clock;
import java.time.Instant;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ApiAdmissionTest {
    @Test
    void preflightIsFreeAndRateLimitResets() throws Exception {
        Clock clock = mock(Clock.class);
        when(clock.instant()).thenReturn(Instant.ofEpochSecond(59));
        var admission = new ApiAdmission(1, 1, clock);
        var req = new MockHttpServletRequest("OPTIONS", "/api/combinations");
        var res = new MockHttpServletResponse();
        assertTrue(admission.preHandle(req, res, this));
        req.setMethod("POST");
        assertTrue(admission.preHandle(req, res, this));
        admission.afterCompletion(req, res, this, null);
        assertFalse(admission.preHandle(req, res, this));
        assertEquals(429, res.getStatus());
        assertEquals("1", res.getHeader("Retry-After"));
        when(clock.instant()).thenReturn(Instant.ofEpochSecond(60));
        assertTrue(admission.preHandle(req, new MockHttpServletResponse(), this));
    }

    @Test
    void releaseSlotAfterFailure() throws Exception {
        var admission = new ApiAdmission(2, 1, Clock.systemUTC());
        var req = new MockHttpServletRequest("POST", "/api/combinations");
        var second = new MockHttpServletRequest("POST", "/api/combinations/upload");
        second.setRemoteAddr("192.0.2.1");
        var res = new MockHttpServletResponse();
        assertTrue(admission.preHandle(req, res, this));
        assertFalse(admission.preHandle(second, res, this));
        admission.afterCompletion(req, res, this, new IllegalArgumentException());
        assertTrue(admission.preHandle(second, new MockHttpServletResponse(), this));
    }
}
