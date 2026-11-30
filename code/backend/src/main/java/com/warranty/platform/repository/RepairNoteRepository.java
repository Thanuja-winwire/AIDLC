package com.warranty.platform.repository;

import com.warranty.platform.domain.RepairNote;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RepairNoteRepository extends JpaRepository<RepairNote, Long> {

    List<RepairNote> findByRequestIdOrderByCreatedAtAscIdAsc(Long requestId);
}
