package org.athlete.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PerformanceRatingRequest {

    @NotNull
    private LocalDate date;

    @Min(1) @Max(10)
    private Integer bowlingRhythm;

    @Min(1) @Max(10)
    private Integer fitness;

    @Min(1) @Max(10)
    private Integer energy;

    @Min(1) @Max(10)
    private Integer focus;

    @Min(1) @Max(10)
    private Integer mood;

    private String notes;
}
