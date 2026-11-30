package com.warranty.platform.security;

import com.warranty.platform.domain.Role;
import com.warranty.platform.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Access to the authenticated caller taken from the JWT. */
public final class CurrentUser {

    public record Principal(Long id, String email, Role role) {
        public boolean isAdmin() {
            return role == Role.ADMIN;
        }

        public boolean isCustomer() {
            return role == Role.CUSTOMER;
        }

        public boolean isTechnician() {
            return role == Role.TECHNICIAN;
        }
    }

    private CurrentUser() {
    }

    public static Principal get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Principal p)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Authentication required");
        }
        return p;
    }

    public static Long id() {
        return get().id();
    }

    public static Role role() {
        return get().role();
    }
}
