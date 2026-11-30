package com.warranty.platform.controller;

import com.warranty.platform.dto.HistoryDtos.RequestHistory;
import com.warranty.platform.service.ServiceHistoryService;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ServiceHistoryController {

    private final ServiceHistoryService history;

    public ServiceHistoryController(ServiceHistoryService history) {
        this.history = history;
    }

    @GetMapping("/api/products/{id}/history")
    @PreAuthorize("hasAnyRole('CUSTOMER','ADMIN')")
    public List<RequestHistory> forProduct(@PathVariable Long id) {
        return history.forProduct(id);
    }

    @GetMapping("/api/history/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    public List<RequestHistory> mine() {
        return history.forCurrentCustomer();
    }
}
