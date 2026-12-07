package com.carenest.backend.security;

import com.carenest.backend.exception.ForbiddenOperationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UserPrincipal getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            throw new ForbiddenOperationException("Authentication required");
        }
        return principal;
    }

    public static Long requireHospitalScope() {
        UserPrincipal principal = getCurrentUser();
        if (principal.getHospitalId() == null) {
            throw new ForbiddenOperationException("User is not assigned to any hospital");
        }
        return principal.getHospitalId();
    }
}
