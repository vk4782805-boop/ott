package com.prime.ott.repository;

import com.prime.ott.model.Title;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface TitleRepository extends JpaRepository<Title, String> {

    Optional<Title> findBySlug(String slug);

    List<Title> findByTypeOrderByAddedAtDesc(String type);

    List<Title> findByFeaturedTrue();

    List<Title> findTop10ByOrderByViewsDesc();

    @Query(value = """
            SELECT * FROM titles t
            WHERE EXISTS (
                SELECT 1 FROM jsonb_array_elements_text(t.genres) AS genre
                WHERE genre = :genre
            )
            """, nativeQuery = true)
    List<Title> findByGenresContaining(String genre);

    @Query(value = """
            SELECT * FROM titles t
            WHERE lower(CAST(t.name AS text)) LIKE lower(CONCAT('%', :query, '%'))
               OR lower(CAST(t.genres AS text)) LIKE lower(CONCAT('%', :query, '%'))
               OR lower(CAST(t.cast_data AS text)) LIKE lower(CONCAT('%', :query, '%'))
               OR lower(CAST(t.synopsis AS text)) LIKE lower(CONCAT('%', :query, '%'))
            """, nativeQuery = true)
    List<Title> search(String query, Pageable pageable);

    @Query(value = """
            SELECT * FROM titles t
            WHERE t.id <> :id
              AND EXISTS (
                SELECT 1 FROM jsonb_array_elements_text(t.genres) AS genre
                WHERE genre = :genre
              )
            """, nativeQuery = true)
    List<Title> findByGenresContainingAndIdNot(String genre, String id, Pageable pageable);

    List<Title> findAllByOrderByAddedAtDesc(Pageable pageable);
}
