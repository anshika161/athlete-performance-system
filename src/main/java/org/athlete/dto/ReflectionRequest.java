package org.athlete.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ReflectionRequest {

    @NotBlank(message = "Content is required")
    private String content;

    @NotNull(message = "Date is required")
    private LocalDate date;
}
