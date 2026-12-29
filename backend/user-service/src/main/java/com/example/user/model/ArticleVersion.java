package com.example.user.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "article_versions")
public class ArticleVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "article_id", nullable = false)
    private Long articleId;

    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    @Column(nullable = false, length = 250)
    private String title;

    @Column(length = 50)
    private String category;

    @Column(columnDefinition = "LONGTEXT")
    private String content;

    @Column(name = "troubleshooting_steps", columnDefinition = "LONGTEXT")
    private String troubleshootingSteps;

    @Column(length = 200)
    private String tags;

    @Column(name = "change_summary", length = 300)
    private String changeSummary;

    @Column(length = 30)
    private String status = "Published";

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public ArticleVersion() {}

    public ArticleVersion(Long articleId, Integer versionNumber, String title, String category,
                          String content, String troubleshootingSteps, String tags,
                          String changeSummary, String status, String createdBy) {
        this.articleId = articleId;
        this.versionNumber = versionNumber;
        this.title = title;
        this.category = category;
        this.content = content;
        this.troubleshootingSteps = troubleshootingSteps;
        this.tags = tags;
        this.changeSummary = changeSummary;
        this.status = status;
        this.createdBy = createdBy;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getArticleId() { return articleId; }
    public void setArticleId(Long articleId) { this.articleId = articleId; }

    public Integer getVersionNumber() { return versionNumber; }
    public void setVersionNumber(Integer versionNumber) { this.versionNumber = versionNumber; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getTroubleshootingSteps() { return troubleshootingSteps; }
    public void setTroubleshootingSteps(String troubleshootingSteps) { this.troubleshootingSteps = troubleshootingSteps; }

    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }

    public String getChangeSummary() { return changeSummary; }
    public void setChangeSummary(String changeSummary) { this.changeSummary = changeSummary; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
