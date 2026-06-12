package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class PerformanceRatingResponse {
    private Long id;
    private Long athleteId;
    private LocalDate date;
    private Integer bowlingRhythm;
    private Integer fitness;
    private Integer energy;
    private Integer focus;
    private Integer mood;
    private Double averageRating;
    private String notes;
    private LocalDateTime createdAt;
}
