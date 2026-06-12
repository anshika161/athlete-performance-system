package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.ApiResponse;
import org.athlete.dto.PracticeSessionRequest;
import org.athlete.dto.PracticeSessionResponse;
import org.athlete.model.PracticeType;
import org.athlete.service.PracticeSessionService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/athletes/{athleteId}/sessions")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PracticeSessionController {

    private final PracticeSessionService sessionService;

    @PostMapping
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> logSession(
            @PathVariable Long athleteId,
            @Valid @RequestBody PracticeSessionRequest request) {
        PracticeSessionResponse response = sessionService.logSession(athleteId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Session logged", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PracticeSessionResponse>>> getSessions(
            @PathVariable Long athleteId,
            @RequestParam(required = false) PracticeType type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        List<PracticeSessionResponse> sessions;
        if (from != null && to != null) {
            sessions = sessionService.getSessionsByDateRange(athleteId, from, to);
        } else if (type != null) {
            sessions = sessionService.getSessionsByType(athleteId, type);
        } else {
            sessions = sessionService.getSessions(athleteId);
        }
        return ResponseEntity.ok(ApiResponse.success(sessions));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> getSession(
            @PathVariable Long athleteId, @PathVariable Long sessionId) {
        return ResponseEntity.ok(ApiResponse.success(sessionService.getSession(athleteId, sessionId)));
    }

    @PutMapping("/{sessionId}")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> updateSession(
            @PathVariable Long athleteId,
            @PathVariable Long sessionId,
            @Valid @RequestBody PracticeSessionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Session updated",
                sessionService.updateSession(athleteId, sessionId, request)));
    }

    @PatchMapping("/{sessionId}/complete")
    public ResponseEntity<ApiResponse<PracticeSessionResponse>> markComplete(
            @PathVariable Long athleteId, @PathVariable Long sessionId) {
        return ResponseEntity.ok(ApiResponse.success("Session marked as complete",
                sessionService.markComplete(athleteId, sessionId)));
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<ApiResponse<Void>> deleteSession(
            @PathVariable Long athleteId, @PathVariable Long sessionId) {
        sessionService.deleteSession(athleteId, sessionId);
        return ResponseEntity.ok(ApiResponse.success("Session deleted", null));
    }
}
