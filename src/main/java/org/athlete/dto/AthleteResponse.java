package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class AthleteResponse {
    private Long id;
    private String name;
    private String email;
    private String sport;
    private LocalDateTime createdAt;
}
