package com.warranty.platform.repository;

import com.warranty.platform.domain.Role;
import com.warranty.platform.domain.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRole(Role role);

    List<User> findByRole(Role role);

    List<User> findAllByOrderByNameAsc();
}
