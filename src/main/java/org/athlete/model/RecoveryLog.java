package org.athlete.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "recovery_logs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RecoveryLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "athlete_id", nullable = false)
    private Athlete athlete;

    @Column(nullable = false)
    private LocalDate date;

    // 1 (fine) – 10 (very sore)
    @Column(name = "soreness_level")
    private Integer sorenessLevel;

    @Column(name = "sleep_hours")
    private Double sleepHours;

    @Column(name = "is_rest_day")
    @Builder.Default
    private boolean restDay = false;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); }
}
