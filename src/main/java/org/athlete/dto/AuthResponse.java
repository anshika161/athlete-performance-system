package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private Long athleteId;
    private String name;
    private String email;
    private String role;
    private String sport;
}
