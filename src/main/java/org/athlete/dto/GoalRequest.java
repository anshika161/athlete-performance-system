package org.athlete.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import org.athlete.model.GoalUnit;

import java.time.LocalDate;

@Data
public class GoalRequest {
    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull @Positive
    private Double targetValue;

    @NotNull
    private GoalUnit unit;

    @NotNull
    private LocalDate startDate;

    private LocalDate endDate;
}
