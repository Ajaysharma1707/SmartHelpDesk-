package com.example.user.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "articles")
public class Article {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 250)
    private String title;

    @Column(nullable = false, length = 50)
    private String category = "Hardware";

    @Column(length = 50)
    private String audience = "All Users";

    @Column(columnDefinition = "TEXT")
    private String preview;

    @Column(columnDefinition = "LONGTEXT")
    private String content;

    @Column(length = 200)
    private String tags;

    @Column(length = 30)
    private String status = "Published";

    private Integer views = 0;

    private Integer helpful = 90;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "current_version")
    private Integer currentVersion = 1;

    @Column(name = "created_by", length = 100)
    private String createdBy = "Administrator";

    @Column(name = "updated_by", length = 100)
    private String updatedBy;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Column(name = "troubleshooting_steps", columnDefinition = "LONGTEXT")
    private String troubleshootingSteps;

    @Column(name = "related_issues", columnDefinition = "TEXT")
    private String relatedIssues;

    @Column(name = "draft_title", length = 250)
    private String draftTitle;

    @Column(name = "draft_category", length = 50)
    private String draftCategory;

    @Column(name = "draft_tags", length = 200)
    private String draftTags;

    @Column(name = "draft_content", columnDefinition = "LONGTEXT")
    private String draftContent;

    @Column(name = "draft_troubleshooting_steps", columnDefinition = "LONGTEXT")
    private String draftTroubleshootingSteps;

    @Column(name = "draft_updated_at")
    private LocalDateTime draftUpdatedAt;

    @Column(name = "has_draft")
    private Boolean hasDraft = false;

    public Article() {}

    public Article(String title, String category, String audience, String preview, String content, String tags, String status) {
        this.title = title;
        this.category = category;
        this.audience = audience;
        this.preview = preview;
        this.content = content;
        this.tags = tags;
        this.status = status;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.currentVersion = 1;
        this.hasDraft = false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getAudience() { return audience; }
    public void setAudience(String audience) { this.audience = audience; }

    public String getPreview() { return preview; }
    public void setPreview(String preview) { this.preview = preview; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getViews() { return views; }
    public void setViews(Integer views) { this.views = views; }

    public Integer getHelpful() { return helpful; }
    public void setHelpful(Integer helpful) { this.helpful = helpful; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Integer getCurrentVersion() { return currentVersion; }
    public void setCurrentVersion(Integer currentVersion) { this.currentVersion = currentVersion; }

    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }

    public String getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(String updatedBy) { this.updatedBy = updatedBy; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getTroubleshootingSteps() { return troubleshootingSteps; }
    public void setTroubleshootingSteps(String troubleshootingSteps) { this.troubleshootingSteps = troubleshootingSteps; }

    public String getRelatedIssues() { return relatedIssues; }
    public void setRelatedIssues(String relatedIssues) { this.relatedIssues = relatedIssues; }

    public String getDraftTitle() { return draftTitle; }
    public void setDraftTitle(String draftTitle) { this.draftTitle = draftTitle; }

    public String getDraftCategory() { return draftCategory; }
    public void setDraftCategory(String draftCategory) { this.draftCategory = draftCategory; }

    public String getDraftTags() { return draftTags; }
    public void setDraftTags(String draftTags) { this.draftTags = draftTags; }

    public String getDraftContent() { return draftContent; }
    public void setDraftContent(String draftContent) { this.draftContent = draftContent; }

    public String getDraftTroubleshootingSteps() { return draftTroubleshootingSteps; }
    public void setDraftTroubleshootingSteps(String draftTroubleshootingSteps) { this.draftTroubleshootingSteps = draftTroubleshootingSteps; }

    public LocalDateTime getDraftUpdatedAt() { return draftUpdatedAt; }
    public void setDraftUpdatedAt(LocalDateTime draftUpdatedAt) { this.draftUpdatedAt = draftUpdatedAt; }

    public Boolean getHasDraft() { return hasDraft != null ? hasDraft : false; }
    public void setHasDraft(Boolean hasDraft) { this.hasDraft = hasDraft; }
}
