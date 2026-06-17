package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.CalendarResponse;
import org.athlete.dto.DashboardResponse;
import org.athlete.dto.DisciplineScoreResponse;
import org.athlete.dto.MissedSessionsResponse;
import org.athlete.dto.PracticeSessionResponse;
import org.athlete.model.PracticeSession;
import org.athlete.repository.PracticeSessionRepository;
import org.athlete.repository.RecoveryLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final PracticeSessionRepository sessionRepository;
    private final RecoveryLogRepository recoveryLogRepository;
    private final AthleteService athleteService;
    private final PracticeSessionService practiceSessionService;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(Long athleteId) {
        athleteService.findById(athleteId);

        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(DayOfWeek.MONDAY);
        LocalDate weekEnd = today.with(DayOfWeek.SUNDAY);
        LocalDate last7Start = today.minusDays(6);

        // Streak calculation
        List<LocalDate> completedDates = sessionRepository
                .findAllDistinctCompletedDatesByAthleteId(athleteId);
        int currentStreak = calculateCurrentStreak(completedDates, today);
        int longestStreak = calculateLongestStreak(completedDates);

        // Total practice time
        Long totalMinutes = sessionRepository.sumDurationByAthleteId(athleteId);
        long totalPracticeMinutes = totalMinutes != null ? totalMinutes : 0;

        // Weekly stats
        long completedThisWeek = sessionRepository
                .countByAthleteIdAndDateBetweenAndCompletedTrue(athleteId, weekStart, weekEnd);
        long totalThisWeek = sessionRepository
                .countByAthleteIdAndDateBetween(athleteId, weekStart, weekEnd);
        double weeklyConsistency = totalThisWeek > 0
                ? Math.round((completedThisWeek * 100.0 / totalThisWeek) * 10.0) / 10.0
                : 0.0;

        // Last 7 days activity heatmap
        List<PracticeSession> recentSessions = sessionRepository
                .findByAthleteIdAndDateBetweenOrderByDateAsc(athleteId, last7Start, today);
        Map<LocalDate, Long> last7Days = buildLast7DaysMap(recentSessions, last7Start, today);

        // Missed sessions
        long missedTotal = sessionRepository
                .findByAthleteIdAndCompletedFalseOrderByDateDesc(athleteId).size();
        long missedThisWeek = sessionRepository
                .findByAthleteIdAndDateBetweenOrderByDateAsc(athleteId, weekStart, weekEnd)
                .stream().filter(s -> !s.isCompleted()).count();

        // Practice type breakdown (total minutes per type)
        List<PracticeSession> allSessions = sessionRepository
                .findByAthleteIdOrderByDateDesc(athleteId);
        Map<String, Long> typeBreakdown = allSessions.stream()
                .filter(PracticeSession::isCompleted)
                .filter(s -> s.getDurationMinutes() != null)
                .collect(Collectors.groupingBy(
                        s -> s.getPracticeType().name(),
                        Collectors.summingLong(PracticeSession::getDurationMinutes)));

        // 5 most recent sessions
        List<PracticeSessionResponse> recent = allSessions.stream()
                .limit(5)
                .map(practiceSessionService::toResponse)
                .collect(Collectors.toList());

        return DashboardResponse.builder()
                .currentStreak(currentStreak)
                .longestStreak(longestStreak)
                .totalPracticeMinutes(totalPracticeMinutes)
                .totalPracticeHours(Math.round((totalPracticeMinutes / 60.0) * 10.0) / 10.0)
                .completedSessionsThisWeek(completedThisWeek)
                .totalSessionsThisWeek(totalThisWeek)
                .weeklyConsistencyPercent(weeklyConsistency)
                .last7DaysActivity(last7Days)
                .missedSessionsTotal(missedTotal)
                .missedSessionsThisWeek(missedThisWeek)
                .practiceTypeBreakdown(typeBreakdown)
                .recentSessions(recent)
                .build();
    }

    @Transactional(readOnly = true)
    public CalendarResponse getCalendar(Long athleteId, LocalDate from, LocalDate to) {
        athleteService.findById(athleteId);

        List<PracticeSession> sessions = sessionRepository
                .findByAthleteIdAndDateBetweenOrderByDateAsc(athleteId, from, to);

        // Build heatmap: every date in range with 0 as default, fill with completed counts
        Map<LocalDate, Long> heatmap = new LinkedHashMap<>();
        from.datesUntil(to.plusDays(1)).forEach(date -> heatmap.put(date, 0L));

        sessions.stream()
                .filter(PracticeSession::isCompleted)
                .collect(Collectors.groupingBy(PracticeSession::getDate, Collectors.counting()))
                .forEach(heatmap::put);

        return CalendarResponse.builder()
                .heatmap(heatmap)
                .from(from)
                .to(to)
                .build();
    }

    @Transactional(readOnly = true)
    public MissedSessionsResponse getMissedSessions(Long athleteId) {
        athleteService.findById(athleteId);

        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(DayOfWeek.MONDAY);
        LocalDate monthStart = today.withDayOfMonth(1);

        List<PracticeSession> allMissed = sessionRepository
                .findByAthleteIdAndCompletedFalseOrderByDateDesc(athleteId);

        long missedThisWeek = allMissed.stream()
                .filter(s -> !s.getDate().isBefore(weekStart) && !s.getDate().isAfter(today))
                .count();

        long missedThisMonth = allMissed.stream()
                .filter(s -> !s.getDate().isBefore(monthStart) && !s.getDate().isAfter(today))
                .count();

        Map<String, Long> missedByType = allMissed.stream()
                .collect(Collectors.groupingBy(
                        s -> s.getPracticeType().name(), Collectors.counting()));

        List<PracticeSessionResponse> missedResponses = allMissed.stream()
                .map(practiceSessionService::toResponse)
                .collect(Collectors.toList());

        return MissedSessionsResponse.builder()
                .totalMissed(allMissed.size())
                .missedThisWeek(missedThisWeek)
                .missedThisMonth(missedThisMonth)
                .missedByType(missedByType)
                .missedSessions(missedResponses)
                .build();
    }

    // Counts consecutive days ending at today (or yesterday) where athlete had a completed session
    private int calculateCurrentStreak(List<LocalDate> completedDates, LocalDate today) {
        if (completedDates.isEmpty()) return 0;

        Set<LocalDate> dateSet = new HashSet<>(completedDates);
        // Allow streak to count if last activity was today or yesterday
        LocalDate check = dateSet.contains(today) ? today : today.minusDays(1);
        if (!dateSet.contains(check)) return 0;

        int streak = 0;
        while (dateSet.contains(check)) {
            streak++;
            check = check.minusDays(1);
        }
        return streak;
    }

    // Finds the longest consecutive sequence in the completed dates list
    private int calculateLongestStreak(List<LocalDate> completedDates) {
        if (completedDates.isEmpty()) return 0;

        List<LocalDate> sorted = new ArrayList<>(new HashSet<>(completedDates));
        Collections.sort(sorted);

        int longest = 1;
        int current = 1;
        for (int i = 1; i < sorted.size(); i++) {
            if (sorted.get(i).equals(sorted.get(i - 1).plusDays(1))) {
                current++;
                longest = Math.max(longest, current);
            } else {
                current = 1;
            }
        }
        return longest;
    }

    @Transactional(readOnly = true)
    public DisciplineScoreResponse getDisciplineScore(Long athleteId) {
        athleteService.findById(athleteId);
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysAgo = today.minusDays(29);

        // 1. Completion rate (40%) — completed / total sessions in last 30 days
        long totalLast30 = sessionRepository.countByAthleteIdAndDateBetween(athleteId, thirtyDaysAgo, today);
        long completedLast30 = sessionRepository.countByAthleteIdAndDateBetweenAndCompletedTrue(athleteId, thirtyDaysAgo, today);
        double completionRate = totalLast30 > 0 ? (completedLast30 * 100.0 / totalLast30) : 0.0;

        // 2. Consistency rate (30%) — distinct active days / 30
        List<LocalDate> activeDates = sessionRepository
                .findDistinctCompletedDatesByAthleteIdBetween(athleteId, thirtyDaysAgo, today);
        long activeDaysLast30 = activeDates.size();
        double consistencyRate = Math.min(100.0, activeDaysLast30 * 100.0 / 30.0);

        // 3. Streak score (20%) — current streak / 30, capped at 100
        List<LocalDate> allCompletedDates = sessionRepository.findAllDistinctCompletedDatesByAthleteId(athleteId);
        int currentStreak = calculateCurrentStreak(allCompletedDates, today);
        double streakScore = Math.min(100.0, currentStreak * 100.0 / 30.0);

        // 4. Recovery tracking score (10%) — days with recovery log / 30
        long recoveryDays = recoveryLogRepository
                .findByAthleteIdAndDateBetweenOrderByDateAsc(athleteId, thirtyDaysAgo, today).size();
        double recoveryScore = Math.min(100.0, recoveryDays * 100.0 / 30.0);

        // Weighted overall score
        double overall = (completionRate * 0.40)
                + (consistencyRate * 0.30)
                + (streakScore     * 0.20)
                + (recoveryScore   * 0.10);
        overall = Math.round(overall * 10.0) / 10.0;

        String grade;
        String message;
        if (overall >= 90)      { grade = "S"; message = "Absolutely elite. Keep dominating."; }
        else if (overall >= 75) { grade = "A"; message = "Exceptional discipline. You're building something real."; }
        else if (overall >= 60) { grade = "B"; message = "Solid work. Push for consistency every day."; }
        else if (overall >= 40) { grade = "C"; message = "Room to grow. Show up more consistently."; }
        else                    { grade = "D"; message = "Start small. One session at a time."; }

        return DisciplineScoreResponse.builder()
                .overallScore(overall)
                .completionRate(Math.round(completionRate * 10.0) / 10.0)
                .consistencyRate(Math.round(consistencyRate * 10.0) / 10.0)
                .streakScore(Math.round(streakScore * 10.0) / 10.0)
                .recoveryScore(Math.round(recoveryScore * 10.0) / 10.0)
                .currentStreak(currentStreak)
                .completedLast30(completedLast30)
                .totalLast30(totalLast30)
                .activeDaysLast30(activeDaysLast30)
                .grade(grade)
                .message(message)
                .build();
    }

    private Map<LocalDate, Long> buildLast7DaysMap(
            List<PracticeSession> sessions, LocalDate from, LocalDate to) {
        Map<LocalDate, Long> map = new LinkedHashMap<>();
        // Fill every day with 0 first
        from.datesUntil(to.plusDays(1)).forEach(date -> map.put(date, 0L));
        // Overwrite with actual completed counts
        sessions.stream()
                .filter(PracticeSession::isCompleted)
                .collect(Collectors.groupingBy(PracticeSession::getDate, Collectors.counting()))
                .forEach(map::put);
        return map;
    }
}
