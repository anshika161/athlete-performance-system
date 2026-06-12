package org.athlete.repository;

import org.athlete.model.Goal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByAthleteIdOrderByCreatedAtDesc(Long athleteId);
    List<Goal> findByAthleteIdAndActiveTrue(Long athleteId);
}
