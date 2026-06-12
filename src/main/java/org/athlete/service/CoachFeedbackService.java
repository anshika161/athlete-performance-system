package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.CoachFeedbackRequest;
import org.athlete.dto.CoachFeedbackResponse;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.model.CoachFeedback;
import org.athlete.repository.CoachFeedbackRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CoachFeedbackService {

    private final CoachFeedbackRepository feedbackRepository;
    private final AthleteService athleteService;

    @Transactional
    public CoachFeedbackResponse addFeedback(Long athleteId, CoachFeedbackRequest request) {
        Athlete athlete = athleteService.findById(athleteId);
        CoachFeedback feedback = CoachFeedback.builder()
                .athlete(athlete)
                .coachName(request.getCoachName())
                .feedback(request.getFeedback())
                .date(request.getDate())
                .rating(request.getRating())
                .build();
        return toResponse(feedbackRepository.save(feedback));
    }

    @Transactional(readOnly = true)
    public List<CoachFeedbackResponse> getFeedback(Long athleteId) {
        athleteService.findById(athleteId);
        return feedbackRepository.findByAthleteIdOrderByDateDesc(athleteId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public void deleteFeedback(Long athleteId, Long feedbackId) {
        athleteService.findById(athleteId);
        CoachFeedback fb = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new ResourceNotFoundException("Feedback not found: " + feedbackId));
        if (!fb.getAthlete().getId().equals(athleteId))
            throw new ResourceNotFoundException("Feedback does not belong to this athlete");
        feedbackRepository.deleteById(feedbackId);
    }

    private CoachFeedbackResponse toResponse(CoachFeedback f) {
        return CoachFeedbackResponse.builder()
                .id(f.getId())
                .athleteId(f.getAthlete().getId())
                .coachName(f.getCoachName())
                .feedback(f.getFeedback())
                .date(f.getDate())
                .rating(f.getRating())
                .createdAt(f.getCreatedAt())
                .build();
    }
}
