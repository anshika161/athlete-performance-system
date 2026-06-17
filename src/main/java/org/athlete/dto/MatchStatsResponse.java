package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class MatchStatsResponse {
    private int totalMatches;
    private int totalWickets;
    private Double avgEconomy;
    private Double avgPlayerRating;
    private List<MatchPerformanceResponse> matches;
}
