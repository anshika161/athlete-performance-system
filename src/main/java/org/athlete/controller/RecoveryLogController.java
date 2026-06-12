package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.*;
import org.athlete.service.RecoveryLogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/athletes/{athleteId}/recovery")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RecoveryLogController {

    private final RecoveryLogService recoveryService;

    @PostMapping
    public ResponseEntity<ApiResponse<RecoveryLogResponse>> saveLog(
            @PathVariable Long athleteId, @Valid @RequestBody RecoveryLogRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Recovery log saved",
                recoveryService.saveLog(athleteId, request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RecoveryLogResponse>>> getLogs(
            @PathVariable Long athleteId) {
        return ResponseEntity.ok(ApiResponse.success(recoveryService.getLogs(athleteId)));
    }

    @DeleteMapping("/{logId}")
    public ResponseEntity<ApiResponse<Void>> deleteLog(
            @PathVariable Long athleteId, @PathVariable Long logId) {
        recoveryService.deleteLog(athleteId, logId);
        return ResponseEntity.ok(ApiResponse.success("Log deleted", null));
    }
}
