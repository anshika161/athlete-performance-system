package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class CoachFeedbackResponse {
    private Long id;
    private Long athleteId;
    private String coachName;
    private String feedback;
    private LocalDate date;
    private Integer rating;
    private LocalDateTime createdAt;
}
