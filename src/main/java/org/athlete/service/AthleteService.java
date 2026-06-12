package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.AthleteRequest;
import org.athlete.dto.AthleteResponse;
import org.athlete.exception.DuplicateResourceException;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.repository.AthleteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AthleteService {

    private final AthleteRepository athleteRepository;

    @Transactional
    public AthleteResponse createAthlete(AthleteRequest request) {
        if (athleteRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Athlete with email already exists: " + request.getEmail());
        }
        Athlete athlete = Athlete.builder()
                .name(request.getName())
                .email(request.getEmail())
                .sport(request.getSport())
                .build();
        return toResponse(athleteRepository.save(athlete));
    }

    @Transactional(readOnly = true)
    public AthleteResponse getAthlete(Long id) {
        return toResponse(findById(id));
    }

    @Transactional(readOnly = true)
    public List<AthleteResponse> getAllAthletes() {
        return athleteRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AthleteResponse updateAthlete(Long id, AthleteRequest request) {
        Athlete athlete = findById(id);
        if (!athlete.getEmail().equals(request.getEmail())
                && athleteRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already in use: " + request.getEmail());
        }
        athlete.setName(request.getName());
        athlete.setEmail(request.getEmail());
        athlete.setSport(request.getSport());
        return toResponse(athleteRepository.save(athlete));
    }

    @Transactional
    public void deleteAthlete(Long id) {
        findById(id);
        athleteRepository.deleteById(id);
    }

    public Athlete findById(Long id) {
        return athleteRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.athlete(id));
    }

    private AthleteResponse toResponse(Athlete athlete) {
        return AthleteResponse.builder()
                .id(athlete.getId())
                .name(athlete.getName())
                .email(athlete.getEmail())
                .sport(athlete.getSport())
                .createdAt(athlete.getCreatedAt())
                .build();
    }
}
