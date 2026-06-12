package org.athlete.dto;

import lombok.Builder;
import lombok.Data;
import org.athlete.model.PracticeType;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class PracticeSessionResponse {
    private Long id;
    private Long athleteId;
    private String athleteName;
    private PracticeType practiceType;
    private Integer durationMinutes;
    private String notes;
    private boolean completed;
    private LocalDate date;
    private LocalDateTime createdAt;
}
