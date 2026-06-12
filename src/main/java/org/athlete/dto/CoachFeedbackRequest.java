package org.athlete.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CoachFeedbackRequest {
    private String coachName;

    @NotBlank
    private String feedback;

    @NotNull
    private LocalDate date;

    @Min(1) @Max(10)
    private Integer rating;
}
