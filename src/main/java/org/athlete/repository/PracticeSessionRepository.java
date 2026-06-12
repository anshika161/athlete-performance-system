package org.athlete.repository;

import org.athlete.model.PracticeSession;
import org.athlete.model.PracticeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PracticeSessionRepository extends JpaRepository<PracticeSession, Long> {

    List<PracticeSession> findByAthleteIdOrderByDateDesc(Long athleteId);

    List<PracticeSession> findByAthleteIdAndDateBetweenOrderByDateAsc(
            Long athleteId, LocalDate start, LocalDate end);

    List<PracticeSession> findByAthleteIdAndDateOrderByCreatedAtAsc(Long athleteId, LocalDate date);

    List<PracticeSession> findByAthleteIdAndPracticeTypeOrderByDateDesc(
            Long athleteId, PracticeType practiceType);

    List<PracticeSession> findByAthleteIdAndCompletedFalseOrderByDateDesc(Long athleteId);

    @Query("SELECT ps FROM PracticeSession ps WHERE ps.athlete.id = :athleteId " +
           "AND ps.completed = true ORDER BY ps.date ASC")
    List<PracticeSession> findCompletedByAthleteIdOrderByDate(@Param("athleteId") Long athleteId);

    @Query("SELECT SUM(ps.durationMinutes) FROM PracticeSession ps " +
           "WHERE ps.athlete.id = :athleteId AND ps.completed = true")
    Long sumDurationByAthleteId(@Param("athleteId") Long athleteId);

    @Query("SELECT SUM(ps.durationMinutes) FROM PracticeSession ps " +
           "WHERE ps.athlete.id = :athleteId AND ps.completed = true " +
           "AND ps.date BETWEEN :start AND :end")
    Long sumDurationByAthleteIdAndDateRange(
            @Param("athleteId") Long athleteId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    long countByAthleteIdAndDateBetweenAndCompletedTrue(
            Long athleteId, LocalDate start, LocalDate end);

    long countByAthleteIdAndDateBetween(Long athleteId, LocalDate start, LocalDate end);

    @Query("SELECT DISTINCT ps.date FROM PracticeSession ps " +
           "WHERE ps.athlete.id = :athleteId AND ps.completed = true " +
           "AND ps.date BETWEEN :start AND :end ORDER BY ps.date ASC")
    List<LocalDate> findDistinctCompletedDatesByAthleteIdBetween(
            @Param("athleteId") Long athleteId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    @Query("SELECT DISTINCT ps.date FROM PracticeSession ps " +
           "WHERE ps.athlete.id = :athleteId AND ps.completed = true ORDER BY ps.date ASC")
    List<LocalDate> findAllDistinctCompletedDatesByAthleteId(@Param("athleteId") Long athleteId);
}
