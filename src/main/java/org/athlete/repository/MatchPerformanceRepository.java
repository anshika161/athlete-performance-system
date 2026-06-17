package org.athlete.repository;

import org.athlete.model.MatchPerformance;
import org.athlete.model.MatchType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchPerformanceRepository extends JpaRepository<MatchPerformance, Long> {

    List<MatchPerformance> findByAthleteIdOrderByMatchDateDesc(Long athleteId);

    List<MatchPerformance> findByAthleteIdAndMatchTypeOrderByMatchDateDesc(Long athleteId, MatchType matchType);

    @Query("SELECT SUM(m.wickets) FROM MatchPerformance m WHERE m.athlete.id = :id")
    Integer sumWicketsByAthleteId(@Param("id") Long id);

    @Query("SELECT AVG(m.economy) FROM MatchPerformance m WHERE m.athlete.id = :id AND m.economy IS NOT NULL")
    Double avgEconomyByAthleteId(@Param("id") Long id);

    @Query("SELECT AVG(m.playerRating) FROM MatchPerformance m WHERE m.athlete.id = :id AND m.playerRating IS NOT NULL")
    Double avgRatingByAthleteId(@Param("id") Long id);
}
