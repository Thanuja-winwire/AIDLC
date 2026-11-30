package com.warranty.platform.service;

import com.warranty.platform.domain.RequestStatus;
import com.warranty.platform.domain.Role;
import com.warranty.platform.domain.User;
import com.warranty.platform.dto.UserDtos.CreateTechnicianRequest;
import com.warranty.platform.dto.UserDtos.UserResponse;
import com.warranty.platform.exception.ApiException;
import com.warranty.platform.repository.ServiceRequestRepository;
import com.warranty.platform.repository.UserRepository;
import java.util.List;
import java.util.Set;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private static final Set<RequestStatus> FINAL = Set.of(RequestStatus.COMPLETED, RequestStatus.CANCELLED);

    private final UserRepository users;
    private final ServiceRequestRepository requests;
    private final PasswordEncoder encoder;

    public UserService(UserRepository users, ServiceRequestRepository requests, PasswordEncoder encoder) {
        this.users = users;
        this.requests = requests;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listAll() {
        return users.findAllByOrderByNameAsc().stream().map(UserResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listTechnicians() {
        return users.findByRole(Role.TECHNICIAN).stream()
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .map(UserResponse::from).toList();
    }

    @Transactional
    public UserResponse createTechnician(CreateTechnicianRequest req) {
        String email = AuthService.normalizeEmail(req.email());
        if (users.existsByEmail(email)) {
            throw ApiException.conflict("DUPLICATE_EMAIL", "An account with this email already exists");
        }
        User u = new User();
        u.setName(req.name().trim());
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(req.password()));
        u.setRole(Role.TECHNICIAN);
        return UserResponse.from(users.save(u));
    }

    @Transactional
    public UserResponse changeRole(Long id, Role newRole) {
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("User not found"));
        if (u.getRole() == newRole) {
            return UserResponse.from(u);
        }
        if (u.getRole() == Role.ADMIN && users.countByRole(Role.ADMIN) <= 1) {
            throw ApiException.conflict("LAST_ADMIN", "The last administrator cannot be demoted");
        }
        if (u.getRole() == Role.TECHNICIAN && requests.existsByTechnicianIdAndStatusNotIn(id, FINAL)) {
            throw ApiException.conflict("HAS_OPEN_ASSIGNMENTS",
                    "This technician still has open assigned requests and cannot change role");
        }
        u.setRole(newRole);
        return UserResponse.from(users.save(u));
    }
}
