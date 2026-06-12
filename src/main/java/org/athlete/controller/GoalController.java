package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.*;
import org.athlete.service.GoalService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/athletes/{athleteId}/goals")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GoalController {

    private final GoalService goalService;

    @PostMapping
    public ResponseEntity<ApiResponse<GoalResponse>> createGoal(
            @PathVariable Long athleteId, @Valid @RequestBody GoalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Goal created", goalService.createGoal(athleteId, request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<GoalResponse>>> getGoals(@PathVariable Long athleteId) {
        return ResponseEntity.ok(ApiResponse.success(goalService.getGoals(athleteId)));
    }

    @GetMapping("/{goalId}")
    public ResponseEntity<ApiResponse<GoalResponse>> getGoal(
            @PathVariable Long athleteId, @PathVariable Long goalId) {
        return ResponseEntity.ok(ApiResponse.success(goalService.getGoal(athleteId, goalId)));
    }

    @PostMapping("/{goalId}/progress")
    public ResponseEntity<ApiResponse<GoalResponse>> logProgress(
            @PathVariable Long athleteId, @PathVariable Long goalId,
            @Valid @RequestBody GoalProgressRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Progress logged",
                goalService.logProgress(athleteId, goalId, request)));
    }

    @PatchMapping("/{goalId}/toggle")
    public ResponseEntity<ApiResponse<GoalResponse>> toggleActive(
            @PathVariable Long athleteId, @PathVariable Long goalId) {
        return ResponseEntity.ok(ApiResponse.success(goalService.toggleActive(athleteId, goalId)));
    }

    @DeleteMapping("/{goalId}")
    public ResponseEntity<ApiResponse<Void>> deleteGoal(
            @PathVariable Long athleteId, @PathVariable Long goalId) {
        goalService.deleteGoal(athleteId, goalId);
        return ResponseEntity.ok(ApiResponse.success("Goal deleted", null));
    }
}
