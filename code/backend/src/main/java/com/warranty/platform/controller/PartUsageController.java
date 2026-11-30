package com.warranty.platform.controller;

import com.warranty.platform.dto.PartNoteDtos.PartRequest;
import com.warranty.platform.dto.PartNoteDtos.PartResponse;
import com.warranty.platform.service.PartUsageService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/service-requests/{requestId}/parts")
public class PartUsageController {

    private final PartUsageService parts;

    public PartUsageController(PartUsageService parts) {
        this.parts = parts;
    }

    @GetMapping
    public List<PartResponse> list(@PathVariable Long requestId) {
        return parts.list(requestId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('TECHNICIAN','ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public PartResponse add(@PathVariable Long requestId, @Valid @RequestBody PartRequest req) {
        return parts.add(requestId, req);
    }

    @DeleteMapping("/{partId}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable Long requestId, @PathVariable Long partId) {
        parts.remove(requestId, partId);
    }
}
