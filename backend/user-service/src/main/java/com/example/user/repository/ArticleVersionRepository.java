package com.example.user.repository;

import com.example.user.model.ArticleVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ArticleVersionRepository extends JpaRepository<ArticleVersion, Long> {
    List<ArticleVersion> findByArticleIdOrderByVersionNumberDesc(Long articleId);
    Optional<ArticleVersion> findByArticleIdAndVersionNumber(Long articleId, Integer versionNumber);
    long countByArticleId(Long articleId);
}
