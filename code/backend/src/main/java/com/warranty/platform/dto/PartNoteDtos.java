package com.warranty.platform.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;

public final class PartNoteDtos {

    private PartNoteDtos() {
    }

    public record PartRequest(
            @NotBlank @Size(max = 150) String partName,
            @Size(max = 100) String partNumber,
            @NotNull @Min(1) @Max(10000) Integer quantity,
            @DecimalMin("0.00") BigDecimal unitCost) {
    }

    public record PartResponse(Long id, Long requestId, String partName, String partNumber, int quantity,
                               BigDecimal unitCost, Long addedById, String addedByName, Instant addedAt) {
    }

    public record NoteRequest(@NotBlank @Size(min = 1, max = 2000) String text) {
    }

    public record NoteResponse(Long id, Long requestId, Long authorId, String authorName, String text, Instant createdAt) {
    }
}
