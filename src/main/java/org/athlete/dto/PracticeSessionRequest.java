package org.athlete.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.athlete.model.PracticeType;

import java.time.LocalDate;

@Data
public class PracticeSessionRequest {

    @NotNull(message = "Practice type is required")
    private PracticeType practiceType;

    @Min(value = 1, message = "Duration must be at least 1 minute")
    private Integer durationMinutes;

    private String notes;

    private boolean completed;

    @NotNull(message = "Date is required")
    private LocalDate date;
}
