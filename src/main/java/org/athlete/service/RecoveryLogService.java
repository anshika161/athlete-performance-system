package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.RecoveryLogRequest;
import org.athlete.dto.RecoveryLogResponse;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.model.RecoveryLog;
import org.athlete.repository.RecoveryLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecoveryLogService {

    private final RecoveryLogRepository recoveryRepository;
    private final AthleteService athleteService;

    @Transactional
    public RecoveryLogResponse saveLog(Long athleteId, RecoveryLogRequest request) {
        Athlete athlete = athleteService.findById(athleteId);
        // Upsert — one log per day
        RecoveryLog log = recoveryRepository
                .findByAthleteIdAndDate(athleteId, request.getDate())
                .orElse(RecoveryLog.builder().athlete(athlete).build());

        log.setDate(request.getDate());
        log.setSorenessLevel(request.getSorenessLevel());
        log.setSleepHours(request.getSleepHours());
        log.setRestDay(request.isRestDay());
        log.setNotes(request.getNotes());

        return toResponse(recoveryRepository.save(log));
    }

    @Transactional(readOnly = true)
    public List<RecoveryLogResponse> getLogs(Long athleteId) {
        athleteService.findById(athleteId);
        return recoveryRepository.findByAthleteIdOrderByDateDesc(athleteId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public void deleteLog(Long athleteId, Long logId) {
        athleteService.findById(athleteId);
        RecoveryLog log = recoveryRepository.findById(logId)
                .orElseThrow(() -> new ResourceNotFoundException("Recovery log not found: " + logId));
        if (!log.getAthlete().getId().equals(athleteId))
            throw new ResourceNotFoundException("Log does not belong to this athlete");
        recoveryRepository.deleteById(logId);
    }

    private RecoveryLogResponse toResponse(RecoveryLog l) {
        return RecoveryLogResponse.builder()
                .id(l.getId())
                .athleteId(l.getAthlete().getId())
                .date(l.getDate())
                .sorenessLevel(l.getSorenessLevel())
                .sleepHours(l.getSleepHours())
                .restDay(l.isRestDay())
                .notes(l.getNotes())
                .createdAt(l.getCreatedAt())
                .build();
    }
}
