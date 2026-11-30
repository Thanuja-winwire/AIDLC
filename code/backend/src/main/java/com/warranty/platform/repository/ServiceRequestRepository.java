package com.warranty.platform.repository;

import com.warranty.platform.domain.RequestStatus;
import com.warranty.platform.domain.ServiceRequest;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long>, JpaSpecificationExecutor<ServiceRequest> {

    List<ServiceRequest> findByProductIdOrderByCreatedAtDesc(Long productId);

    boolean existsByProductId(Long productId);

    boolean existsByCustomerId(Long customerId);

    boolean existsByTechnicianId(Long technicianId);

    boolean existsByTechnicianIdAndStatusNotIn(Long technicianId, Collection<RequestStatus> statuses);
}
