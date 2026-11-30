package com.warranty.platform.domain;

public enum RequestStatus {
    SUBMITTED, ASSIGNED, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED;

    public boolean isFinal() {
        return this == COMPLETED || this == CANCELLED;
    }
}
