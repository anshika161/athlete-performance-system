package org.athlete.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class RecoveryLogRequest {

    @NotNull
    private LocalDate date;

    @Min(1) @Max(10)
    private Integer sorenessLevel;

    @Min(0) @Max(24)
    private Double sleepHours;

    private boolean restDay;

    private String notes;
}
