package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.PracticeSessionRequest;
import org.athlete.dto.PracticeSessionResponse;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.model.PracticeSession;
import org.athlete.model.PracticeType;
import org.athlete.repository.PracticeSessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PracticeSessionService {

    private final PracticeSessionRepository sessionRepository;
    private final AthleteService athleteService;

    @Transactional
    public PracticeSessionResponse logSession(Long athleteId, PracticeSessionRequest request) {
        Athlete athlete = athleteService.findById(athleteId);
        PracticeSession session = PracticeSession.builder()
                .athlete(athlete)
                .practiceType(request.getPracticeType())
                .durationMinutes(request.getDurationMinutes())
                .notes(request.getNotes())
                .completed(request.isCompleted())
                .date(request.getDate())
                .build();
        return toResponse(sessionRepository.save(session));
    }

    @Transactional(readOnly = true)
    public List<PracticeSessionResponse> getSessions(Long athleteId) {
        athleteService.findById(athleteId);
        return sessionRepository.findByAthleteIdOrderByDateDesc(athleteId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PracticeSessionResponse> getSessionsByDateRange(
            Long athleteId, LocalDate start, LocalDate end) {
        athleteService.findById(athleteId);
        return sessionRepository.findByAthleteIdAndDateBetweenOrderByDateAsc(athleteId, start, end)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PracticeSessionResponse> getSessionsByType(
            Long athleteId, PracticeType type) {
        athleteService.findById(athleteId);
        return sessionRepository.findByAthleteIdAndPracticeTypeOrderByDateDesc(athleteId, type)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PracticeSessionResponse getSession(Long athleteId, Long sessionId) {
        PracticeSession session = findSessionForAthlete(athleteId, sessionId);
        return toResponse(session);
    }

    @Transactional
    public PracticeSessionResponse updateSession(Long athleteId, Long sessionId,
                                                  PracticeSessionRequest request) {
        PracticeSession session = findSessionForAthlete(athleteId, sessionId);
        session.setPracticeType(request.getPracticeType());
        session.setDurationMinutes(request.getDurationMinutes());
        session.setNotes(request.getNotes());
        session.setCompleted(request.isCompleted());
        session.setDate(request.getDate());
        return toResponse(sessionRepository.save(session));
    }

    @Transactional
    public PracticeSessionResponse markComplete(Long athleteId, Long sessionId) {
        PracticeSession session = findSessionForAthlete(athleteId, sessionId);
        session.setCompleted(true);
        return toResponse(sessionRepository.save(session));
    }

    @Transactional
    public void deleteSession(Long athleteId, Long sessionId) {
        findSessionForAthlete(athleteId, sessionId);
        sessionRepository.deleteById(sessionId);
    }

    private PracticeSession findSessionForAthlete(Long athleteId, Long sessionId) {
        athleteService.findById(athleteId);
        PracticeSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> ResourceNotFoundException.session(sessionId));
        if (!session.getAthlete().getId().equals(athleteId)) {
            throw new ResourceNotFoundException("Session " + sessionId + " does not belong to athlete " + athleteId);
        }
        return session;
    }

    public PracticeSessionResponse toResponse(PracticeSession session) {
        return PracticeSessionResponse.builder()
                .id(session.getId())
                .athleteId(session.getAthlete().getId())
                .athleteName(session.getAthlete().getName())
                .practiceType(session.getPracticeType())
                .durationMinutes(session.getDurationMinutes())
                .notes(session.getNotes())
                .completed(session.isCompleted())
                .date(session.getDate())
                .createdAt(session.getCreatedAt())
                .build();
    }
}
