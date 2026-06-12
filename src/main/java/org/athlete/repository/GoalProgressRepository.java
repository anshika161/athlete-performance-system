package org.athlete.repository;

import org.athlete.model.GoalProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoalProgressRepository extends JpaRepository<GoalProgress, Long> {
    List<GoalProgress> findByGoalIdOrderByDateAsc(Long goalId);

    @Query("SELECT COALESCE(SUM(gp.valueLogged), 0) FROM GoalProgress gp WHERE gp.goal.id = :goalId")
    Double sumValueByGoalId(@Param("goalId") Long goalId);
}
