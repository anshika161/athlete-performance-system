package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.Map;

@Data
@Builder
public class CalendarResponse {
    // date -> number of completed sessions (for heatmap intensity)
    private Map<LocalDate, Long> heatmap;
    private LocalDate from;
    private LocalDate to;
}
