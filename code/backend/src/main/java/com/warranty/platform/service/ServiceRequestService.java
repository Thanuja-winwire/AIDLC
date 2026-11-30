package com.warranty.platform.service;

import com.warranty.platform.domain.Priority;
import com.warranty.platform.domain.Product;
import com.warranty.platform.domain.RequestStatus;
import com.warranty.platform.domain.Role;
import com.warranty.platform.domain.ServiceRequest;
import com.warranty.platform.domain.StatusHistory;
import com.warranty.platform.domain.User;
import com.warranty.platform.dto.RequestDtos.CreateRequest;
import com.warranty.platform.dto.RequestDtos.PageResponse;
import com.warranty.platform.dto.RequestDtos.ServiceRequestResponse;
import com.warranty.platform.exception.ApiException;
import com.warranty.platform.repository.ServiceRequestRepository;
import com.warranty.platform.repository.StatusHistoryRepository;
import com.warranty.platform.repository.UserRepository;
import com.warranty.platform.security.CurrentUser;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Request lifecycle (BR-S1 to BR-S10). Every status change writes a StatusHistory row in the same transaction. */
@Service
public class ServiceRequestService {

    private static final Set<RequestStatus> FINAL = Set.of(RequestStatus.COMPLETED, RequestStatus.CANCELLED);
    private static final DateTimeFormatter WHEN = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm 'UTC'").withZone(ZoneOffset.UTC);

    private final ServiceRequestRepository requests;
    private final StatusHistoryRepository history;
    private final UserRepository users;
    private final WarrantyService warranty;
    private final AccessPolicy access;
    private final Clock clock;

    public ServiceRequestService(ServiceRequestRepository requests, StatusHistoryRepository history, UserRepository users,
                                 WarrantyService warranty, AccessPolicy access, Clock clock) {
        this.requests = requests;
        this.history = history;
        this.users = users;
        this.warranty = warranty;
        this.access = access;
        this.clock = clock;
    }

    @Transactional
    public ServiceRequestResponse create(CreateRequest req) {
        Product product = access.requireProduct(req.productId());
        CurrentUser.Principal me = CurrentUser.get();
        if (!product.getOwner().getId().equals(me.id())) {
            throw ApiException.notFound("Product not found");
        }
        ServiceRequest r = new ServiceRequest();
        r.setProduct(product);
        r.setCustomer(product.getOwner());
        r.setIssueDescription(req.issueDescription().trim());
        r.setPriority(req.priority() == null ? Priority.MEDIUM : req.priority());
        r.setStatus(RequestStatus.SUBMITTED);
        r.setInWarranty(warranty.isInWarranty(product.getPurchaseDate(), product.getWarrantyExpiry(), warranty.today()));
        r = requests.save(r);
        record(r, null, RequestStatus.SUBMITTED, "Request submitted");
        return toResponse(r);
    }

    @Transactional(readOnly = true)
    public PageResponse<ServiceRequestResponse> list(RequestStatus status, Long technicianId, LocalDate from, LocalDate to,
                                                     int page, int size) {
        CurrentUser.Principal me = CurrentUser.get();
        if (!me.isAdmin() && (technicianId != null || from != null || to != null)) {
            throw ApiException.forbidden("These filters are only available to administrators");
        }
        Specification<ServiceRequest> spec = (root, q, cb) -> cb.conjunction();
        if (me.isCustomer()) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("customer").get("id"), me.id()));
        } else if (me.isTechnician()) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("technician").get("id"), me.id()));
        }
        if (status != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("status"), status));
        }
        if (technicianId != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("technician").get("id"), technicianId));
        }
        if (from != null) {
            Instant start = from.atStartOfDay(ZoneOffset.UTC).toInstant();
            spec = spec.and((root, q, cb) -> cb.greaterThanOrEqualTo(root.get("createdAt"), start));
        }
        if (to != null) {
            Instant endExclusive = to.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
            spec = spec.and((root, q, cb) -> cb.lessThan(root.get("createdAt"), endExclusive));
        }
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<ServiceRequest> result = requests.findAll(spec,
                PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "createdAt", "id")));
        return new PageResponse<>(result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public ServiceRequestResponse get(Long id) {
        return toResponse(access.requireRequest(id));
    }

    @Transactional
    public ServiceRequestResponse assign(Long id, Long technicianId) {
        ServiceRequest r = access.requireRequest(id);
        if (r.getStatus() != RequestStatus.SUBMITTED && r.getStatus() != RequestStatus.ASSIGNED
                && r.getStatus() != RequestStatus.SCHEDULED) {
            throw invalid(r.getStatus(), RequestStatus.ASSIGNED);
        }
        User tech = users.findById(technicianId).orElseThrow(() -> ApiException.notFound("Technician not found"));
        if (tech.getRole() != Role.TECHNICIAN) {
            throw ApiException.fieldError("technicianId", "Selected user is not a technician");
        }
        RequestStatus from = r.getStatus();
        r.setTechnician(tech);
        r.setStatus(from == RequestStatus.SUBMITTED ? RequestStatus.ASSIGNED : from);
        r = requests.save(r);
        record(r, from, r.getStatus(), (from == RequestStatus.SUBMITTED ? "Assigned to " : "Reassigned to ") + tech.getName());
        return toResponse(r);
    }

    @Transactional
    public ServiceRequestResponse schedule(Long id, Instant scheduledAt) {
        ServiceRequest r = access.requireRequest(id);
        if (r.getStatus() != RequestStatus.ASSIGNED && r.getStatus() != RequestStatus.SCHEDULED) {
            throw invalid(r.getStatus(), RequestStatus.SCHEDULED);
        }
        if (r.getTechnician() == null) {
            throw ApiException.conflict("TECHNICIAN_NOT_ASSIGNED", "Assign a technician before scheduling");
        }
        if (!scheduledAt.isAfter(Instant.now(clock)) || scheduledAt.isBefore(r.getCreatedAt())) {
            throw ApiException.fieldError("scheduledAt", "Repair date must be in the future");
        }
        RequestStatus from = r.getStatus();
        r.setScheduledAt(scheduledAt);
        r.setStatus(RequestStatus.SCHEDULED);
        r = requests.save(r);
        record(r, from, RequestStatus.SCHEDULED,
                (from == RequestStatus.SCHEDULED ? "Rescheduled to " : "Scheduled for ") + WHEN.format(scheduledAt));
        return toResponse(r);
    }

    @Transactional
    public ServiceRequestResponse start(Long id) {
        ServiceRequest r = access.requireRequest(id);
        CurrentUser.Principal me = CurrentUser.get();
        if (!me.isTechnician() || r.getTechnician() == null || !r.getTechnician().getId().equals(me.id())) {
            throw ApiException.forbidden("Only the assigned technician can start this job");
        }
        if (r.getStatus() != RequestStatus.SCHEDULED) {
            throw invalid(r.getStatus(), RequestStatus.IN_PROGRESS);
        }
        r.setStatus(RequestStatus.IN_PROGRESS);
        r = requests.save(r);
        record(r, RequestStatus.SCHEDULED, RequestStatus.IN_PROGRESS, "Work started");
        return toResponse(r);
    }

    @Transactional
    public ServiceRequestResponse complete(Long id, String summary) {
        ServiceRequest r = access.requireRequest(id);
        CurrentUser.Principal me = CurrentUser.get();
        if (me.isCustomer() || (me.isTechnician() && !r.getTechnician().getId().equals(me.id()))) {
            throw ApiException.forbidden("You cannot complete this request");
        }
        if (r.getStatus() != RequestStatus.IN_PROGRESS) {
            throw invalid(r.getStatus(), RequestStatus.COMPLETED);
        }
        r.setStatus(RequestStatus.COMPLETED);
        r.setCompletedAt(Instant.now(clock));
        r.setCompletionSummary(summary == null || summary.isBlank() ? null : summary.trim());
        r = requests.save(r);
        record(r, RequestStatus.IN_PROGRESS, RequestStatus.COMPLETED, "Repair completed");
        return toResponse(r);
    }

    @Transactional
    public ServiceRequestResponse cancel(Long id) {
        ServiceRequest r = access.requireRequest(id);
        CurrentUser.Principal me = CurrentUser.get();
        if (me.isTechnician()) {
            throw ApiException.forbidden("Technicians cannot cancel requests");
        }
        if (r.getStatus() != RequestStatus.SUBMITTED && r.getStatus() != RequestStatus.ASSIGNED
                && r.getStatus() != RequestStatus.SCHEDULED) {
            throw invalid(r.getStatus(), RequestStatus.CANCELLED);
        }
        RequestStatus from = r.getStatus();
        r.setStatus(RequestStatus.CANCELLED);
        r = requests.save(r);
        record(r, from, RequestStatus.CANCELLED, "Request cancelled");
        return toResponse(r);
    }

    static boolean isFinal(RequestStatus s) {
        return FINAL.contains(s);
    }

    private void record(ServiceRequest r, RequestStatus from, RequestStatus to, String detail) {
        StatusHistory h = new StatusHistory();
        h.setRequest(r);
        h.setFromStatus(from);
        h.setToStatus(to);
        h.setChangedBy(users.getReferenceById(CurrentUser.id()));
        h.setDetail(detail);
        history.save(h);
    }

    private ApiException invalid(RequestStatus from, RequestStatus to) {
        return ApiException.conflict("INVALID_TRANSITION", "Cannot move a request from " + from + " to " + to);
    }

    ServiceRequestResponse toResponse(ServiceRequest r) {
        User t = r.getTechnician();
        return new ServiceRequestResponse(
                r.getId(), r.getProduct().getId(), r.getProduct().getName(), r.getProduct().getSerialNumber(),
                r.getCustomer().getId(), r.getCustomer().getName(), r.getIssueDescription(), r.getPriority(),
                r.getStatus(), r.isInWarranty(), t == null ? null : t.getId(), t == null ? null : t.getName(),
                r.getScheduledAt(), r.getCompletionSummary(), r.getCreatedAt(), r.getUpdatedAt(), r.getCompletedAt());
    }

    List<ServiceRequest> unused() {
        return new ArrayList<>();
    }
}
