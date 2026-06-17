package org.athlete.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "match_performances")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MatchPerformance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "athlete_id", nullable = false)
    private Athlete athlete;

    @Column(nullable = false)
    private LocalDate matchDate;

    private String opponent;
    private String venue;

    @Enumerated(EnumType.STRING)
    private MatchType matchType;

    // Bowling stats
    private Integer overs;
    private Integer wickets;
    private Integer runsConceded;
    private Double economy;          // auto-calculated if null
    private Integer maidens;
    private Double avgBowlingSpeed;  // km/h
    private Integer dotBalls;

    // Batting stats (optional for all-rounders)
    private Integer runsScored;
    private Integer ballsFaced;
    private Integer fours;
    private Integer sixes;

    // Overall
    private Integer playerRating;    // self-rating 1–10
    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        // Auto-calculate economy if we have overs and runs
        if (this.economy == null && this.overs != null && this.overs > 0 && this.runsConceded != null) {
            this.economy = Math.round((this.runsConceded * 10.0 / this.overs)) / 10.0;
        }
    }
}
