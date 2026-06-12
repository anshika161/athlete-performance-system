package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
@Builder
public class DashboardResponse {

    // Streak info
    private int currentStreak;
    private int longestStreak;

    // Practice totals
    private long totalPracticeMinutes;
    private double totalPracticeHours;

    // Weekly stats
    private long completedSessionsThisWeek;
    private long totalSessionsThisWeek;
    private double weeklyConsistencyPercent;

    // Last 7 days activity (date -> session count)
    private Map<LocalDate, Long> last7DaysActivity;

    // Missed sessions
    private long missedSessionsTotal;
    private long missedSessionsThisWeek;

    // Practice type breakdown (type -> total minutes)
    private Map<String, Long> practiceTypeBreakdown;

    // Most recent sessions
    private List<PracticeSessionResponse> recentSessions;
}
