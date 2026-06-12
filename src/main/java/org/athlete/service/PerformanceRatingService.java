package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.PerformanceRatingRequest;
import org.athlete.dto.PerformanceRatingResponse;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.model.PerformanceRating;
import org.athlete.repository.PerformanceRatingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PerformanceRatingService {

    private final PerformanceRatingRepository ratingRepository;
    private final AthleteService athleteService;

    @Transactional
    public PerformanceRatingResponse saveRating(Long athleteId, PerformanceRatingRequest request) {
        Athlete athlete = athleteService.findById(athleteId);
        // If rating for this date already exists, update it
        PerformanceRating rating = ratingRepository
                .findByAthleteIdAndDate(athleteId, request.getDate())
                .orElse(PerformanceRating.builder().athlete(athlete).build());

        rating.setDate(request.getDate());
        rating.setBowlingRhythm(request.getBowlingRhythm());
        rating.setFitness(request.getFitness());
        rating.setEnergy(request.getEnergy());
        rating.setFocus(request.getFocus());
        rating.setMood(request.getMood());
        rating.setNotes(request.getNotes());

        return toResponse(ratingRepository.save(rating));
    }

    @Transactional(readOnly = true)
    public List<PerformanceRatingResponse> getRatings(Long athleteId) {
        athleteService.findById(athleteId);
        return ratingRepository.findByAthleteIdOrderByDateDesc(athleteId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PerformanceRatingResponse> getRatingsByRange(Long athleteId, LocalDate from, LocalDate to) {
        athleteService.findById(athleteId);
        return ratingRepository.findByAthleteIdAndDateBetweenOrderByDateAsc(athleteId, from, to)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public void deleteRating(Long athleteId, Long ratingId) {
        athleteService.findById(athleteId);
        PerformanceRating rating = ratingRepository.findById(ratingId)
                .orElseThrow(() -> new ResourceNotFoundException("Rating not found: " + ratingId));
        if (!rating.getAthlete().getId().equals(athleteId))
            throw new ResourceNotFoundException("Rating does not belong to this athlete");
        ratingRepository.deleteById(ratingId);
    }

    public PerformanceRatingResponse toResponse(PerformanceRating r) {
        List<Integer> values = List.of(r.getBowlingRhythm(), r.getFitness(),
                r.getEnergy(), r.getFocus(), r.getMood())
                .stream().filter(v -> v != null).collect(Collectors.toList());
        double avg = values.isEmpty() ? 0.0
                : Math.round(values.stream().mapToInt(Integer::intValue).average().orElse(0) * 10.0) / 10.0;

        return PerformanceRatingResponse.builder()
                .id(r.getId())
                .athleteId(r.getAthlete().getId())
                .date(r.getDate())
                .bowlingRhythm(r.getBowlingRhythm())
                .fitness(r.getFitness())
                .energy(r.getEnergy())
                .focus(r.getFocus())
                .mood(r.getMood())
                .averageRating(avg)
                .notes(r.getNotes())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
