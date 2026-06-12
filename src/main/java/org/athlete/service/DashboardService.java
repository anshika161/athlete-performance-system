package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.CalendarResponse;
import org.athlete.dto.DashboardResponse;
import org.athlete.dto.MissedSessionsResponse;
import org.athlete.dto.PracticeSessionResponse;
import org.athlete.model.PracticeSession;
import org.athlete.repository.PracticeSessionRepository;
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
