package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class GoalProgressResponse {
    private Long id;
    private Long goalId;
    private Double valueLogged;
    private LocalDate date;
    private String notes;
    private LocalDateTime createdAt;
}
