package com.warranty.platform;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.warranty.platform.domain.WarrantyState;
import com.warranty.platform.service.WarrantyService;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class WarrantyServiceTest {

    private WarrantyService at(String date) {
        return new WarrantyService(Clock.fixed(LocalDate.parse(date).atStartOfDay().toInstant(ZoneOffset.UTC), ZoneOffset.UTC));
    }

    @Test
    void expiryClampsToLastDayOfShorterMonth() {
        assertEquals(LocalDate.parse("2025-02-28"), at("2024-01-01").computeExpiry(LocalDate.parse("2024-08-31"), 6));
    }

    @Test
    void activeThroughExpiryDateInclusive() {
        LocalDate expiry = LocalDate.parse("2025-01-10");
        assertEquals(WarrantyState.ACTIVE, at("2025-01-10").stateOf(expiry));
        assertEquals(WarrantyState.EXPIRED, at("2025-01-11").stateOf(expiry));
    }

    @Test
    void daysRemainingNeverNegative() {
        LocalDate expiry = LocalDate.parse("2025-01-10");
        assertEquals(5, at("2025-01-05").daysRemaining(expiry));
        assertEquals(0, at("2025-03-01").daysRemaining(expiry));
    }

    @Test
    void zeroMonthWarrantyActiveOnlyOnPurchaseDay() {
        WarrantyService svc = at("2025-05-01");
        LocalDate purchase = LocalDate.parse("2025-05-01");
        LocalDate expiry = svc.computeExpiry(purchase, 0);
        assertEquals(purchase, expiry);
        assertEquals(WarrantyState.ACTIVE, svc.stateOf(expiry));
        assertEquals(WarrantyState.EXPIRED, at("2025-05-02").stateOf(expiry));
    }

    @Test
    void isInWarrantyChecksBounds() {
        WarrantyService svc = at("2025-05-01");
        LocalDate purchase = LocalDate.parse("2024-05-01");
        LocalDate expiry = LocalDate.parse("2025-05-01");
        assertTrue(svc.isInWarranty(purchase, expiry, LocalDate.parse("2025-05-01")));
        assertFalse(svc.isInWarranty(purchase, expiry, LocalDate.parse("2025-05-02")));
        assertFalse(svc.isInWarranty(purchase, expiry, LocalDate.parse("2024-04-30")));
    }
}
