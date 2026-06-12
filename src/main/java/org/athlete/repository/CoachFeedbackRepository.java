package org.athlete.repository;

import org.athlete.model.CoachFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CoachFeedbackRepository extends JpaRepository<CoachFeedback, Long> {
    List<CoachFeedback> findByAthleteIdOrderByDateDesc(Long athleteId);
}
