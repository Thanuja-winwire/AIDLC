package com.warranty.platform.service;

import com.warranty.platform.domain.WarrantyState;
import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Service;

/** Pure warranty calculations (BR-W1 to BR-W7). */
@Service
public class WarrantyService {

    private final Clock clock;

    public WarrantyService(Clock clock) {
        this.clock = clock;
    }

    /** purchaseDate plus calendar months; java.time clamps to the last day of shorter months. */
    public LocalDate computeExpiry(LocalDate purchaseDate, int warrantyMonths) {
        return purchaseDate.plusMonths(warrantyMonths);
    }

    public LocalDate today() {
        return LocalDate.now(clock);
    }

    public WarrantyState stateOf(LocalDate expiry) {
        return !today().isAfter(expiry) ? WarrantyState.ACTIVE : WarrantyState.EXPIRED;
    }

    public long daysRemaining(LocalDate expiry) {
        return Math.max(0, ChronoUnit.DAYS.between(today(), expiry));
    }

    public boolean isInWarranty(LocalDate purchaseDate, LocalDate expiry, LocalDate at) {
        return !at.isBefore(purchaseDate) && !at.isAfter(expiry);
    }
}
