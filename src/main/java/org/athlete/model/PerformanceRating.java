package org.athlete.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "performance_ratings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PerformanceRating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "athlete_id", nullable = false)
    private Athlete athlete;

    @Column(nullable = false)
    private LocalDate date;

    // All ratings 1–10
    @Column(name = "bowling_rhythm")
    private Integer bowlingRhythm;

    private Integer fitness;
    private Integer energy;
    private Integer focus;
    private Integer mood;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); }
}
