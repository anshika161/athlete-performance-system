package org.athlete.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.athlete.dto.ApiResponse;
import org.athlete.dto.ReflectionRequest;
import org.athlete.dto.ReflectionResponse;
import org.athlete.service.ReflectionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/athletes/{athleteId}/reflections")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReflectionController {

    private final ReflectionService reflectionService;

    @PostMapping
    public ResponseEntity<ApiResponse<ReflectionResponse>> addReflection(
            @PathVariable Long athleteId,
            @Valid @RequestBody ReflectionRequest request) {
        ReflectionResponse response = reflectionService.addReflection(athleteId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Reflection saved", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ReflectionResponse>>> getReflections(
            @PathVariable Long athleteId) {
        return ResponseEntity.ok(ApiResponse.success(reflectionService.getReflections(athleteId)));
    }

    @GetMapping("/{reflectionId}")
    public ResponseEntity<ApiResponse<ReflectionResponse>> getReflection(
            @PathVariable Long athleteId, @PathVariable Long reflectionId) {
        return ResponseEntity.ok(ApiResponse.success(
                reflectionService.getReflection(athleteId, reflectionId)));
    }

    @PutMapping("/{reflectionId}")
    public ResponseEntity<ApiResponse<ReflectionResponse>> updateReflection(
            @PathVariable Long athleteId,
            @PathVariable Long reflectionId,
            @Valid @RequestBody ReflectionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Reflection updated",
                reflectionService.updateReflection(athleteId, reflectionId, request)));
    }

    @DeleteMapping("/{reflectionId}")
    public ResponseEntity<ApiResponse<Void>> deleteReflection(
            @PathVariable Long athleteId, @PathVariable Long reflectionId) {
        reflectionService.deleteReflection(athleteId, reflectionId);
        return ResponseEntity.ok(ApiResponse.success("Reflection deleted", null));
    }
}
