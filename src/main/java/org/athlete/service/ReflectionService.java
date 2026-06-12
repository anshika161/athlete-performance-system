package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.ReflectionRequest;
import org.athlete.dto.ReflectionResponse;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.model.Reflection;
import org.athlete.repository.ReflectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReflectionService {

    private final ReflectionRepository reflectionRepository;
    private final AthleteService athleteService;

    @Transactional
    public ReflectionResponse addReflection(Long athleteId, ReflectionRequest request) {
        Athlete athlete = athleteService.findById(athleteId);
        Reflection reflection = Reflection.builder()
                .athlete(athlete)
                .content(request.getContent())
                .date(request.getDate())
                .build();
        return toResponse(reflectionRepository.save(reflection));
    }

    @Transactional(readOnly = true)
    public List<ReflectionResponse> getReflections(Long athleteId) {
        athleteService.findById(athleteId);
        return reflectionRepository.findByAthleteIdOrderByDateDesc(athleteId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ReflectionResponse getReflection(Long athleteId, Long reflectionId) {
        return toResponse(findReflectionForAthlete(athleteId, reflectionId));
    }

    @Transactional
    public ReflectionResponse updateReflection(Long athleteId, Long reflectionId,
                                                ReflectionRequest request) {
        Reflection reflection = findReflectionForAthlete(athleteId, reflectionId);
        reflection.setContent(request.getContent());
        reflection.setDate(request.getDate());
        return toResponse(reflectionRepository.save(reflection));
    }

    @Transactional
    public void deleteReflection(Long athleteId, Long reflectionId) {
        findReflectionForAthlete(athleteId, reflectionId);
        reflectionRepository.deleteById(reflectionId);
    }

    private Reflection findReflectionForAthlete(Long athleteId, Long reflectionId) {
        athleteService.findById(athleteId);
        Reflection reflection = reflectionRepository.findById(reflectionId)
                .orElseThrow(() -> ResourceNotFoundException.reflection(reflectionId));
        if (!reflection.getAthlete().getId().equals(athleteId)) {
            throw new ResourceNotFoundException("Reflection " + reflectionId
                    + " does not belong to athlete " + athleteId);
        }
        return reflection;
    }

    private ReflectionResponse toResponse(Reflection reflection) {
        return ReflectionResponse.builder()
                .id(reflection.getId())
                .athleteId(reflection.getAthlete().getId())
                .athleteName(reflection.getAthlete().getName())
                .content(reflection.getContent())
                .date(reflection.getDate())
                .createdAt(reflection.getCreatedAt())
                .build();
    }
}
