package com.warranty.platform.dto;

import com.warranty.platform.domain.WarrantyState;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public final class ProductDtos {

    private ProductDtos() {
    }

    /** Used for create and update. warrantyMonths is only honoured on create (BR-P4). */
    public record ProductRequest(
            @NotBlank @Size(max = 150) String name,
            @NotBlank @Size(max = 100) String model,
            @NotBlank @Size(max = 100) String serialNumber,
            @NotNull @PastOrPresent(message = "Purchase date cannot be in the future") LocalDate purchaseDate,
            @DecimalMin("0.00") BigDecimal purchasePrice,
            @Size(max = 150) String retailer,
            @Min(0) @Max(120) Integer warrantyMonths) {
    }

    public record WarrantyUpdateRequest(@NotNull @Min(0) @Max(120) Integer warrantyMonths) {
    }

    public record ProductResponse(
            Long id,
            Long ownerId,
            String ownerName,
            String name,
            String model,
            String serialNumber,
            LocalDate purchaseDate,
            BigDecimal purchasePrice,
            String retailer,
            int warrantyMonths,
            LocalDate warrantyExpiry,
            WarrantyState warrantyState,
            long daysRemaining,
            Instant createdAt) {
    }
}
