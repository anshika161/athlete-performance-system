package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.*;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.model.Goal;
import org.athlete.model.GoalProgress;
import org.athlete.repository.GoalProgressRepository;
import org.athlete.repository.GoalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GoalService {

    private final GoalRepository goalRepository;
    private final GoalProgressRepository progressRepository;
    private final AthleteService athleteService;

    @Transactional
    public GoalResponse createGoal(Long athleteId, GoalRequest request) {
        Athlete athlete = athleteService.findById(athleteId);
        Goal goal = Goal.builder()
                .athlete(athlete)
                .title(request.getTitle())
                .description(request.getDescription())
                .targetValue(request.getTargetValue())
                .unit(request.getUnit())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();
        return toResponse(goalRepository.save(goal));
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> getGoals(Long athleteId) {
        athleteService.findById(athleteId);
        return goalRepository.findByAthleteIdOrderByCreatedAtDesc(athleteId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public GoalResponse getGoal(Long athleteId, Long goalId) {
        return toResponse(findGoalForAthlete(athleteId, goalId));
    }

    @Transactional
    public GoalResponse logProgress(Long athleteId, Long goalId, GoalProgressRequest request) {
        Goal goal = findGoalForAthlete(athleteId, goalId);
        GoalProgress progress = GoalProgress.builder()
                .goal(goal)
                .valueLogged(request.getValueLogged())
                .date(request.getDate())
                .notes(request.getNotes())
                .build();
        progressRepository.save(progress);
        return toResponse(goalRepository.findById(goalId).get());
    }

    @Transactional
    public GoalResponse toggleActive(Long athleteId, Long goalId) {
        Goal goal = findGoalForAthlete(athleteId, goalId);
        goal.setActive(!goal.isActive());
        return toResponse(goalRepository.save(goal));
    }

    @Transactional
    public void deleteGoal(Long athleteId, Long goalId) {
        findGoalForAthlete(athleteId, goalId);
        goalRepository.deleteById(goalId);
    }

    private Goal findGoalForAthlete(Long athleteId, Long goalId) {
        athleteService.findById(athleteId);
        Goal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal not found: " + goalId));
        if (!goal.getAthlete().getId().equals(athleteId))
            throw new ResourceNotFoundException("Goal " + goalId + " does not belong to athlete " + athleteId);
        return goal;
    }

    private GoalResponse toResponse(Goal goal) {
        Double progressValue = progressRepository.sumValueByGoalId(goal.getId());
        if (progressValue == null) progressValue = 0.0;
        double pct = Math.min(100.0, Math.round((progressValue / goal.getTargetValue()) * 1000.0) / 10.0);

        List<GoalProgressResponse> entries = progressRepository.findByGoalIdOrderByDateAsc(goal.getId())
                .stream().map(p -> GoalProgressResponse.builder()
                        .id(p.getId())
                        .goalId(goal.getId())
                        .valueLogged(p.getValueLogged())
                        .date(p.getDate())
                        .notes(p.getNotes())
                        .createdAt(p.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return GoalResponse.builder()
                .id(goal.getId())
                .athleteId(goal.getAthlete().getId())
                .title(goal.getTitle())
                .description(goal.getDescription())
                .targetValue(goal.getTargetValue())
                .unit(goal.getUnit())
                .startDate(goal.getStartDate())
                .endDate(goal.getEndDate())
                .active(goal.isActive())
                .progressValue(progressValue)
                .completionPercent(pct)
                .createdAt(goal.getCreatedAt())
                .progressEntries(entries)
                .build();
    }
}
