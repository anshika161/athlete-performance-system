package org.athlete.repository;

import org.athlete.model.Reflection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReflectionRepository extends JpaRepository<Reflection, Long> {

    List<Reflection> findByAthleteIdOrderByDateDesc(Long athleteId);

    List<Reflection> findByAthleteIdAndDateBetweenOrderByDateDesc(
            Long athleteId, LocalDate start, LocalDate end);

    List<Reflection> findByAthleteIdAndDate(Long athleteId, LocalDate date);
}
