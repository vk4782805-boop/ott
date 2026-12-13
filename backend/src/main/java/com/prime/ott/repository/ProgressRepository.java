package com.prime.ott.repository;

import com.prime.ott.model.Progress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface ProgressRepository extends JpaRepository<Progress, String> {

    List<Progress> findTop20ByProfileIdOrderByUpdatedAtDesc(String profileId);

    Optional<Progress> findByProfileIdAndTitleId(String profileId, String titleId);

    @Transactional
    void deleteByProfileIdAndTitleId(String profileId, String titleId);

    long countByProfileId(String profileId);
}
