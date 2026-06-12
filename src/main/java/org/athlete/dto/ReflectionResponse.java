package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class ReflectionResponse {
    private Long id;
    private Long athleteId;
    private String athleteName;
    private String content;
    private LocalDate date;
    private LocalDateTime createdAt;
}
