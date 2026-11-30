package com.warranty.platform.service;

import com.warranty.platform.domain.PartUsage;
import com.warranty.platform.domain.ServiceRequest;
import com.warranty.platform.dto.PartNoteDtos.PartRequest;
import com.warranty.platform.dto.PartNoteDtos.PartResponse;
import com.warranty.platform.exception.ApiException;
import com.warranty.platform.repository.PartUsageRepository;
import com.warranty.platform.repository.UserRepository;
import com.warranty.platform.security.CurrentUser;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PartUsageService {

    private final PartUsageRepository parts;
    private final UserRepository users;
    private final AccessPolicy access;

    public PartUsageService(PartUsageRepository parts, UserRepository users, AccessPolicy access) {
        this.parts = parts;
        this.users = users;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<PartResponse> list(Long requestId) {
        ServiceRequest r = access.requireRequest(requestId);
        return parts.findByRequestIdOrderByAddedAtAscIdAsc(r.getId()).stream().map(PartUsageService::toResponse).toList();
    }

    @Transactional
    public PartResponse add(Long requestId, PartRequest req) {
        ServiceRequest r = requireWritable(requestId);
        PartUsage p = new PartUsage();
        p.setRequest(r);
        p.setPartName(req.partName().trim());
        p.setPartNumber(req.partNumber() == null || req.partNumber().isBlank() ? null : req.partNumber().trim());
        p.setQuantity(req.quantity());
        p.setUnitCost(req.unitCost());
        p.setAddedBy(users.getReferenceById(CurrentUser.id()));
        return toResponse(parts.save(p));
    }

    @Transactional
    public void remove(Long requestId, Long partId) {
        ServiceRequest r = access.requireRequest(requestId);
        if (!CurrentUser.get().isAdmin()) {
            throw ApiException.forbidden("Only administrators can remove parts");
        }
        if (ServiceRequestService.isFinal(r.getStatus())) {
            throw ApiException.conflict("REQUEST_LOCKED", "This request is closed and can no longer be changed");
        }
        PartUsage p = parts.findById(partId)
                .filter(found -> found.getRequest().getId().equals(r.getId()))
                .orElseThrow(() -> ApiException.notFound("Part not found"));
        parts.delete(p);
    }

    /** Shared by parts and notes: staff only, technician assigned, request not final (BR-R1, BR-R2). */
    static ServiceRequest requireWritable(AccessPolicy access, Long requestId) {
        ServiceRequest r = access.requireRequest(requestId);
        if (CurrentUser.get().isCustomer()) {
            throw ApiException.forbidden("Customers cannot modify repair records");
        }
        if (ServiceRequestService.isFinal(r.getStatus())) {
            throw ApiException.conflict("REQUEST_LOCKED", "This request is closed and can no longer be changed");
        }
        if (r.getTechnician() == null) {
            throw ApiException.conflict("TECHNICIAN_NOT_ASSIGNED", "Assign a technician first");
        }
        return r;
    }

    private ServiceRequest requireWritable(Long requestId) {
        return requireWritable(access, requestId);
    }

    static PartResponse toResponse(PartUsage p) {
        return new PartResponse(p.getId(), p.getRequest().getId(), p.getPartName(), p.getPartNumber(), p.getQuantity(),
                p.getUnitCost(), p.getAddedBy().getId(), p.getAddedBy().getName(), p.getAddedAt());
    }
}
