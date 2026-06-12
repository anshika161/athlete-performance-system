package org.athlete.dto;

import lombok.Builder;
import lombok.Data;
import org.athlete.model.GoalUnit;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class GoalResponse {
    private Long id;
    private Long athleteId;
    private String title;
    private String description;
    private Double targetValue;
    private GoalUnit unit;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean active;
    private Double progressValue;
    private Double completionPercent;
    private LocalDateTime createdAt;
    private List<GoalProgressResponse> progressEntries;
}
