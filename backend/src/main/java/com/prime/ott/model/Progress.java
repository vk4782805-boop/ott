package com.prime.ott.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "progress", uniqueConstraints = @UniqueConstraint(
        name = "profile_title_idx",
        columnNames = {"profile_id", "title_id"}))
public class Progress {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String userId;
    private String profileId;
    private String titleId;
    private String episodeId;
    private int positionSeconds;
    private int durationSeconds;
    @Column(nullable = false)
    private Instant updatedAt;

    public double percent() {
        if (durationSeconds <= 0) {
            return 0;
        }
        return Math.min(100d, (positionSeconds * 100d) / durationSeconds);
    }
}
