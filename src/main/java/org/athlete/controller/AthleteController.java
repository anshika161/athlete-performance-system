package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.ApiResponse;
import org.athlete.dto.AthleteRequest;
import org.athlete.dto.AthleteResponse;
import org.athlete.service.AthleteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/athletes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AthleteController {

    private final AthleteService athleteService;

    @PostMapping
    public ResponseEntity<ApiResponse<AthleteResponse>> createAthlete(
            @Valid @RequestBody AthleteRequest request) {
        AthleteResponse response = athleteService.createAthlete(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Athlete created successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AthleteResponse>> getAthlete(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(athleteService.getAthlete(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AthleteResponse>>> getAllAthletes() {
        return ResponseEntity.ok(ApiResponse.success(athleteService.getAllAthletes()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AthleteResponse>> updateAthlete(
            @PathVariable Long id, @Valid @RequestBody AthleteRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Athlete updated", athleteService.updateAthlete(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAthlete(@PathVariable Long id) {
        athleteService.deleteAthlete(id);
        return ResponseEntity.ok(ApiResponse.success("Athlete deleted", null));
    }
}
