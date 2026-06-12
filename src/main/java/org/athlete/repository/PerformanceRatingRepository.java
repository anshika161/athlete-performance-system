package org.athlete.repository;

import org.athlete.model.PerformanceRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface PerformanceRatingRepository extends JpaRepository<PerformanceRating, Long> {
    List<PerformanceRating> findByAthleteIdOrderByDateDesc(Long athleteId);
    List<PerformanceRating> findByAthleteIdAndDateBetweenOrderByDateAsc(Long athleteId, LocalDate from, LocalDate to);
    Optional<PerformanceRating> findByAthleteIdAndDate(Long athleteId, LocalDate date);
}
