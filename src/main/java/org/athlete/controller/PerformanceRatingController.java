package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.*;
import org.athlete.service.PerformanceRatingService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/athletes/{athleteId}/ratings")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PerformanceRatingController {

    private final PerformanceRatingService ratingService;

    @PostMapping
    public ResponseEntity<ApiResponse<PerformanceRatingResponse>> saveRating(
            @PathVariable Long athleteId, @Valid @RequestBody PerformanceRatingRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Rating saved",
                ratingService.saveRating(athleteId, request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PerformanceRatingResponse>>> getRatings(
            @PathVariable Long athleteId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        List<PerformanceRatingResponse> data = (from != null && to != null)
                ? ratingService.getRatingsByRange(athleteId, from, to)
                : ratingService.getRatings(athleteId);
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @DeleteMapping("/{ratingId}")
    public ResponseEntity<ApiResponse<Void>> deleteRating(
            @PathVariable Long athleteId, @PathVariable Long ratingId) {
        ratingService.deleteRating(athleteId, ratingId);
        return ResponseEntity.ok(ApiResponse.success("Rating deleted", null));
    }
}
