package com.warranty.platform.repository;

import com.warranty.platform.domain.Product;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Product> findAllByOrderByCreatedAtDesc();

    boolean existsByOwnerIdAndSerialKey(Long ownerId, String serialKey);

    boolean existsByOwnerIdAndSerialKeyAndIdNot(Long ownerId, String serialKey, Long id);
}
