package org.athlete.dto;

import lombok.Builder;
import lombok.Data;
import org.athlete.model.MatchType;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class MatchPerformanceResponse {
    private Long id;
    private Long athleteId;
    private LocalDate matchDate;
    private String opponent;
    private String venue;
    private MatchType matchType;
    private Integer overs;
    private Integer wickets;
    private Integer runsConceded;
    private Double economy;
    private Integer maidens;
    private Double avgBowlingSpeed;
    private Integer dotBalls;
    private Integer runsScored;
    private Integer ballsFaced;
    private Integer fours;
    private Integer sixes;
    private Integer playerRating;
    private String notes;
    private LocalDateTime createdAt;
}
