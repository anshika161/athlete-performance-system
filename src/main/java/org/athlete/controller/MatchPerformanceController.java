package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.ApiResponse;
import org.athlete.dto.MatchPerformanceRequest;
import org.athlete.dto.MatchPerformanceResponse;
import org.athlete.dto.MatchStatsResponse;
import org.athlete.model.MatchType;
import org.athlete.service.MatchPerformanceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/athletes/{athleteId}/matches")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MatchPerformanceController {

    private final MatchPerformanceService matchService;

    @PostMapping
    public ResponseEntity<ApiResponse<MatchPerformanceResponse>> logMatch(
            @PathVariable Long athleteId,
            @Valid @RequestBody MatchPerformanceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Match logged", matchService.logMatch(athleteId, request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<MatchStatsResponse>> getStats(
            @PathVariable Long athleteId,
            @RequestParam(required = false) MatchType type) {
        return ResponseEntity.ok(ApiResponse.success(matchService.getStats(athleteId, type)));
    }

    @DeleteMapping("/{matchId}")
    public ResponseEntity<ApiResponse<Void>> deleteMatch(
            @PathVariable Long athleteId, @PathVariable Long matchId) {
        matchService.deleteMatch(athleteId, matchId);
        return ResponseEntity.ok(ApiResponse.success("Match deleted", null));
    }
}
