package com.warranty.platform.repository;

import com.warranty.platform.domain.PartUsage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PartUsageRepository extends JpaRepository<PartUsage, Long> {

    List<PartUsage> findByRequestIdOrderByAddedAtAscIdAsc(Long requestId);
}
