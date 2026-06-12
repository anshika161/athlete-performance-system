package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.*;
import org.athlete.service.CoachFeedbackService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/athletes/{athleteId}/coach-feedback")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CoachFeedbackController {

    private final CoachFeedbackService feedbackService;

    @PostMapping
    public ResponseEntity<ApiResponse<CoachFeedbackResponse>> addFeedback(
            @PathVariable Long athleteId, @Valid @RequestBody CoachFeedbackRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Feedback saved",
                        feedbackService.addFeedback(athleteId, request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CoachFeedbackResponse>>> getFeedback(
            @PathVariable Long athleteId) {
        return ResponseEntity.ok(ApiResponse.success(feedbackService.getFeedback(athleteId)));
    }

    @DeleteMapping("/{feedbackId}")
    public ResponseEntity<ApiResponse<Void>> deleteFeedback(
            @PathVariable Long athleteId, @PathVariable Long feedbackId) {
        feedbackService.deleteFeedback(athleteId, feedbackId);
        return ResponseEntity.ok(ApiResponse.success("Feedback deleted", null));
    }
}
