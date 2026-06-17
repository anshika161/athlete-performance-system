package org.athlete.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.athlete.model.MatchType;

import java.time.LocalDate;

@Data
public class MatchPerformanceRequest {

    @NotNull
    private LocalDate matchDate;

    private String opponent;
    private String venue;
    private MatchType matchType;

    // Bowling
    private Integer overs;
    private Integer wickets;
    private Integer runsConceded;
    private Double economy;
    private Integer maidens;
    private Double avgBowlingSpeed;
    private Integer dotBalls;

    // Batting
    private Integer runsScored;
    private Integer ballsFaced;
    private Integer fours;
    private Integer sixes;

    @Min(1) @Max(10)
    private Integer playerRating;
    private String notes;
}
