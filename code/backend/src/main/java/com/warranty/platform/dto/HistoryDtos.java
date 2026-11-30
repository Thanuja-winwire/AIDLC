package com.warranty.platform.dto;

import com.warranty.platform.domain.RequestStatus;
import java.time.Instant;
import java.util.List;

public final class HistoryDtos {

    private HistoryDtos() {
    }

    /** type is one of STATUS_CHANGE, PART_ADDED, NOTE_ADDED. */
    public record HistoryEntry(String type, Instant timestamp, String actorName, String description) {
    }

    public record RequestHistory(
            Long requestId,
            Long productId,
            String productName,
            String issueDescription,
            RequestStatus status,
            boolean inWarranty,
            Instant createdAt,
            List<HistoryEntry> entries) {
    }
}
