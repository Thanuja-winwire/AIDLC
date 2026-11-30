package com.warranty.platform.controller;

import com.warranty.platform.dto.PartNoteDtos.NoteRequest;
import com.warranty.platform.dto.PartNoteDtos.NoteResponse;
import com.warranty.platform.service.RepairNoteService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/service-requests/{requestId}/notes")
public class RepairNoteController {

    private final RepairNoteService notes;

    public RepairNoteController(RepairNoteService notes) {
        this.notes = notes;
    }

    @GetMapping
    public List<NoteResponse> list(@PathVariable Long requestId) {
        return notes.list(requestId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('TECHNICIAN','ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public NoteResponse add(@PathVariable Long requestId, @Valid @RequestBody NoteRequest req) {
        return notes.add(requestId, req);
    }
}
