package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class RecoveryLogResponse {
    private Long id;
    private Long athleteId;
    private LocalDate date;
    private Integer sorenessLevel;
    private Double sleepHours;
    private boolean restDay;
    private String notes;
    private LocalDateTime createdAt;
}
