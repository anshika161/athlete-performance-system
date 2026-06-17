package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DisciplineScoreResponse {
    private double overallScore;           // 0–100
    private double completionRate;         // % sessions completed
    private double consistencyRate;        // % days active in last 30
    private double streakScore;            // current streak contribution
    private double recoveryScore;          // % days with recovery log
    private int currentStreak;
    private long completedLast30;
    private long totalLast30;
    private long activeDaysLast30;
    private String grade;                  // S, A, B, C, D
    private String message;
}
