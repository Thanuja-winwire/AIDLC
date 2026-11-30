package com.warranty.platform.dto;

import com.warranty.platform.domain.Priority;
import com.warranty.platform.domain.RequestStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class RequestDtos {

    private RequestDtos() {
    }

    public record CreateRequest(
            @NotNull Long productId,
            @NotNull @Size(min = 10, max = 2000, message = "Description must be 10-2000 characters") String issueDescription,
            Priority priority) {
    }

    public record AssignRequest(@NotNull Long technicianId) {
    }

    public record ScheduleRequest(@NotNull Instant scheduledAt) {
    }

    public record CompleteRequest(@Size(max = 2000) String completionSummary) {
    }

    public record ServiceRequestResponse(
            Long id,
            Long productId,
            String productName,
            String productSerialNumber,
            Long customerId,
            String customerName,
            String issueDescription,
            Priority priority,
            RequestStatus status,
            boolean inWarranty,
            Long technicianId,
            String technicianName,
            Instant scheduledAt,
            String completionSummary,
            Instant createdAt,
            Instant updatedAt,
            Instant completedAt) {
    }

    public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {
    }
}
