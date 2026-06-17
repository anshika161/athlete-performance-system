package org.athlete.controller;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.ApiResponse;
import org.athlete.dto.CalendarResponse;
import org.athlete.dto.DashboardResponse;
import org.athlete.dto.DisciplineScoreResponse;
import org.athlete.dto.MissedSessionsResponse;
import org.athlete.service.DashboardService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/athletes/{athleteId}")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboard(
            @PathVariable Long athleteId) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getDashboard(athleteId)));
    }

    @GetMapping("/calendar")
    public ResponseEntity<ApiResponse<CalendarResponse>> getCalendar(
            @PathVariable Long athleteId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        // Default: current month
        if (from == null) from = LocalDate.now().withDayOfMonth(1);
        if (to == null) to = LocalDate.now();

        return ResponseEntity.ok(ApiResponse.success(dashboardService.getCalendar(athleteId, from, to)));
    }

    @GetMapping("/missed")
    public ResponseEntity<ApiResponse<MissedSessionsResponse>> getMissedSessions(
            @PathVariable Long athleteId) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getMissedSessions(athleteId)));
    }

    @GetMapping("/discipline-score")
    public ResponseEntity<ApiResponse<DisciplineScoreResponse>> getDisciplineScore(
            @PathVariable Long athleteId) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getDisciplineScore(athleteId)));
    }
}
