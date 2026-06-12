package org.athlete.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDate;

@Data
public class GoalProgressRequest {
    @NotNull @Positive
    private Double valueLogged;

    @NotNull
    private LocalDate date;

    private String notes;
}
