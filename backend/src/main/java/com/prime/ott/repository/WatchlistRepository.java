package com.prime.ott.repository;

import com.prime.ott.model.WatchlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface WatchlistRepository extends JpaRepository<WatchlistItem, String> {

    List<WatchlistItem> findByProfileIdOrderByAddedAtDesc(String profileId);

    Optional<WatchlistItem> findByProfileIdAndTitleId(String profileId, String titleId);

    boolean existsByProfileIdAndTitleId(String profileId, String titleId);

    @Transactional
    void deleteByProfileIdAndTitleId(String profileId, String titleId);

    long countByProfileId(String profileId);
}
