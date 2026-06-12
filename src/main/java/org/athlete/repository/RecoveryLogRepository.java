package org.athlete.repository;

import org.athlete.model.RecoveryLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface RecoveryLogRepository extends JpaRepository<RecoveryLog, Long> {
    List<RecoveryLog> findByAthleteIdOrderByDateDesc(Long athleteId);
    List<RecoveryLog> findByAthleteIdAndDateBetweenOrderByDateAsc(Long athleteId, LocalDate from, LocalDate to);
    Optional<RecoveryLog> findByAthleteIdAndDate(Long athleteId, LocalDate date);
}
