package com.warranty.platform.controller;

import com.warranty.platform.domain.RequestStatus;
import com.warranty.platform.dto.RequestDtos.AssignRequest;
import com.warranty.platform.dto.RequestDtos.CompleteRequest;
import com.warranty.platform.dto.RequestDtos.CreateRequest;
import com.warranty.platform.dto.RequestDtos.PageResponse;
import com.warranty.platform.dto.RequestDtos.ScheduleRequest;
import com.warranty.platform.dto.RequestDtos.ServiceRequestResponse;
import com.warranty.platform.service.ServiceRequestService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/service-requests")
public class ServiceRequestController {

    private final ServiceRequestService service;

    public ServiceRequestController(ServiceRequestService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceRequestResponse create(@Valid @RequestBody CreateRequest req) {
        return service.create(req);
    }

    @GetMapping
    public PageResponse<ServiceRequestResponse> list(
            @RequestParam(required = false) RequestStatus status,
            @RequestParam(required = false) Long technicianId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.list(status, technicianId, from, to, page, size);
    }

    @GetMapping("/{id}")
    public ServiceRequestResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ServiceRequestResponse assign(@PathVariable Long id, @Valid @RequestBody AssignRequest req) {
        return service.assign(id, req.technicianId());
    }

    @PostMapping("/{id}/schedule")
    @PreAuthorize("hasRole('ADMIN')")
    public ServiceRequestResponse schedule(@PathVariable Long id, @Valid @RequestBody ScheduleRequest req) {
        return service.schedule(id, req.scheduledAt());
    }

    @PostMapping("/{id}/start")
    @PreAuthorize("hasRole('TECHNICIAN')")
    public ServiceRequestResponse start(@PathVariable Long id) {
        return service.start(id);
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('TECHNICIAN','ADMIN')")
    public ServiceRequestResponse complete(@PathVariable Long id, @Valid @RequestBody(required = false) CompleteRequest req) {
        return service.complete(id, req == null ? null : req.completionSummary());
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('CUSTOMER','ADMIN')")
    public ServiceRequestResponse cancel(@PathVariable Long id) {
        return service.cancel(id);
    }
}
