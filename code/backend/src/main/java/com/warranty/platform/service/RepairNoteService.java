package com.warranty.platform.service;

import com.warranty.platform.domain.RepairNote;
import com.warranty.platform.domain.ServiceRequest;
import com.warranty.platform.dto.PartNoteDtos.NoteRequest;
import com.warranty.platform.dto.PartNoteDtos.NoteResponse;
import com.warranty.platform.repository.RepairNoteRepository;
import com.warranty.platform.repository.UserRepository;
import com.warranty.platform.security.CurrentUser;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RepairNoteService {

    private final RepairNoteRepository notes;
    private final UserRepository users;
    private final AccessPolicy access;

    public RepairNoteService(RepairNoteRepository notes, UserRepository users, AccessPolicy access) {
        this.notes = notes;
        this.users = users;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<NoteResponse> list(Long requestId) {
        ServiceRequest r = access.requireRequest(requestId);
        return notes.findByRequestIdOrderByCreatedAtAscIdAsc(r.getId()).stream().map(RepairNoteService::toResponse).toList();
    }

    @Transactional
    public NoteResponse add(Long requestId, NoteRequest req) {
        ServiceRequest r = PartUsageService.requireWritable(access, requestId);
        RepairNote n = new RepairNote();
        n.setRequest(r);
        n.setText(req.text().trim());
        n.setAuthor(users.getReferenceById(CurrentUser.id()));
        return toResponse(notes.save(n));
    }

    static NoteResponse toResponse(RepairNote n) {
        return new NoteResponse(n.getId(), n.getRequest().getId(), n.getAuthor().getId(), n.getAuthor().getName(),
                n.getText(), n.getCreatedAt());
    }
}
