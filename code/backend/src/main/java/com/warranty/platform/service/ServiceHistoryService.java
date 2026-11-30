package com.warranty.platform.service;

import com.warranty.platform.domain.Product;
import com.warranty.platform.domain.ServiceRequest;
import com.warranty.platform.domain.StatusHistory;
import com.warranty.platform.dto.HistoryDtos.HistoryEntry;
import com.warranty.platform.dto.HistoryDtos.RequestHistory;
import com.warranty.platform.exception.ApiException;
import com.warranty.platform.repository.PartUsageRepository;
import com.warranty.platform.repository.ProductRepository;
import com.warranty.platform.repository.RepairNoteRepository;
import com.warranty.platform.repository.ServiceRequestRepository;
import com.warranty.platform.repository.StatusHistoryRepository;
import com.warranty.platform.security.CurrentUser;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Service history is derived on read (BR-H1, BR-H2); there is no history table. */
@Service
public class ServiceHistoryService {

    private final ServiceRequestRepository requests;
    private final ProductRepository products;
    private final StatusHistoryRepository statusHistory;
    private final PartUsageRepository parts;
    private final RepairNoteRepository notes;
    private final AccessPolicy access;

    public ServiceHistoryService(ServiceRequestRepository requests, ProductRepository products,
                                 StatusHistoryRepository statusHistory, PartUsageRepository parts,
                                 RepairNoteRepository notes, AccessPolicy access) {
        this.requests = requests;
        this.products = products;
        this.statusHistory = statusHistory;
        this.parts = parts;
        this.notes = notes;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<RequestHistory> forProduct(Long productId) {
        Product p = access.requireProduct(productId);
        return requests.findByProductIdOrderByCreatedAtDesc(p.getId()).stream().map(this::build).toList();
    }

    @Transactional(readOnly = true)
    public List<RequestHistory> forCurrentCustomer() {
        CurrentUser.Principal me = CurrentUser.get();
        if (!me.isCustomer()) {
            throw ApiException.forbidden("Only customers have a personal history");
        }
        List<RequestHistory> all = new ArrayList<>();
        for (Product p : products.findByOwnerIdOrderByCreatedAtDesc(me.id())) {
            all.addAll(forProduct(p.getId()));
        }
        all.sort(Comparator.comparing(RequestHistory::createdAt).reversed());
        return all;
    }

    private RequestHistory build(ServiceRequest r) {
        List<HistoryEntry> entries = new ArrayList<>();
        for (StatusHistory h : statusHistory.findByRequestIdOrderByChangedAtAscIdAsc(r.getId())) {
            String desc = h.getDetail() != null ? h.getDetail()
                    : (h.getFromStatus() == null ? "" : h.getFromStatus() + " to ") + h.getToStatus();
            entries.add(new HistoryEntry("STATUS_CHANGE", h.getChangedAt(), h.getChangedBy().getName(),
                    desc + " (" + h.getToStatus() + ")"));
        }
        parts.findByRequestIdOrderByAddedAtAscIdAsc(r.getId()).forEach(p -> entries.add(new HistoryEntry(
                "PART_ADDED", p.getAddedAt(), p.getAddedBy().getName(),
                p.getQuantity() + " x " + p.getPartName() + (p.getPartNumber() == null ? "" : " (" + p.getPartNumber() + ")"))));
        notes.findByRequestIdOrderByCreatedAtAscIdAsc(r.getId()).forEach(n -> entries.add(new HistoryEntry(
                "NOTE_ADDED", n.getCreatedAt(), n.getAuthor().getName(), n.getText())));
        entries.sort(Comparator.comparing(HistoryEntry::timestamp));
        return new RequestHistory(r.getId(), r.getProduct().getId(), r.getProduct().getName(), r.getIssueDescription(),
                r.getStatus(), r.isInWarranty(), r.getCreatedAt(), entries);
    }
}
