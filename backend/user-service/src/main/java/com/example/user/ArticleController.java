package com.example.user;

import com.example.user.model.Article;
import com.example.user.model.ArticleVersion;
import com.example.user.repository.ArticleRepository;
import com.example.user.repository.ArticleVersionRepository;
import com.example.user.security.JwtUtils;
import jakarta.annotation.PostConstruct;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping({"/api/articles", "/api/knowledge-base/articles"})
public class ArticleController {

    private final ArticleRepository articleRepository;
    private final ArticleVersionRepository articleVersionRepository;
    private final AuditLogService auditLogService;
    private final JwtUtils jwtUtils;

    public ArticleController(ArticleRepository articleRepository,
                             ArticleVersionRepository articleVersionRepository,
                             AuditLogService auditLogService,
                             JwtUtils jwtUtils) {
        this.articleRepository = articleRepository;
        this.articleVersionRepository = articleVersionRepository;
        this.auditLogService = auditLogService;
        this.jwtUtils = jwtUtils;
    }

    // ── Helper: extract caller username & role ────────────────────────────────
    private String getAuthUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (auth != null && auth.isAuthenticated()) ? (String) auth.getPrincipal() : null;
    }

    private String getAuthRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        return auth.getAuthorities().stream()
                .findFirst().map(a -> a.getAuthority()).orElse(null);
    }

    private boolean isAdmin() {
        String role = getAuthRole();
        return "ROLE_ADMINISTRATOR".equalsIgnoreCase(role);
    }

    @PostConstruct
    public void seedInitialArticles() {
        if (articleRepository.count() == 0) {
            seedArticle(
                "Resolving Display Driver Issues After Windows Update",
                "Hardware",
                "All Users",
                "Step-by-step guide to fix screen flickering, black screens, and refresh rate issues caused by Windows Update KB rollouts.",
                "Problem Overview: Windows updates frequently overwrite or corrupt display drivers, causing flickering or black screens.\n\nSolution Steps:\n1. Open Device Manager (Win+X > Device Manager)\n2. Expand 'Display Adapters'\n3. Right-click your GPU > Update driver > Browse my computer > Let me pick\n4. Select the previous driver version\n5. If unavailable, reinstall latest OEM driver",
                "1. Open Device Manager (Win+X > Device Manager)\n2. Expand 'Display Adapters'\n3. Right-click GPU > Update Driver > Browse my computer > Let me pick\n4. Select previous driver version\n5. If unavailable, reinstall OEM driver",
                "windows, display, driver, hardware"
            );

            seedArticle(
                "VPN Troubleshooting: Common Causes and Fixes",
                "Network",
                "All Users",
                "Diagnose and resolve Cisco AnyConnect and GlobalProtect VPN drops, authentication failures, and DTLS timeout errors.",
                "Common VPN Drop Causes: DTLS timeout, IP conflicts, and firewall blocking UDP 4500/500 are top causes.\n\nFix for DTLS Timeouts:\n1. Open AnyConnect Profile Editor\n2. Set DPDonConnect to 60 seconds\n3. Switch to TLS fallback if drops persist.",
                "1. Open AnyConnect Profile Editor\n2. Set DPDonConnect to 60 seconds\n3. Switch VPN protocol from DTLS to TLS as fallback\n4. Check IP conflicts via arp -a",
                "vpn, network, cisco, connectivity"
            );

            seedArticle(
                "Microsoft Outlook Crash: Repair and Recovery Guide",
                "Software",
                "All Users",
                "Resolve Outlook crashes caused by corrupt PST files, faulty add-ins, or mso.dll faults using Safe Mode and Quick Repair.",
                "Identify Crash Type: Open Event Viewer > Windows Logs > Application. Filter by 'OUTLOOK.EXE'.\n\nAdd-in Isolation:\n1. Run: outlook.exe /safe\n2. If Outlook opens fine, disable COM add-ins one by one.",
                "1. Run outlook.exe /safe\n2. File > Options > Add-ins > COM Add-ins > Go\n3. Disable suspect add-ins and restart\n4. Run Quick Repair via Settings > Installed Apps",
                "outlook, email, crash, office"
            );

            seedArticle(
                "SharePoint Access Issues: Permissions and Licensing",
                "Access",
                "All Users",
                "Resolve SharePoint 'Access Denied' errors by checking site permissions, Entra ID group membership, and M365 license assignment.",
                "Check Site Permissions First: Go to SharePoint site > Settings > Site Permissions > Check permissions.\n\nFix Group Membership:\n1. Open Microsoft Entra admin center\n2. Verify user is in the authorized SharePoint security group.",
                "1. Check Site Permissions via SharePoint Settings > Site Permissions\n2. Verify M365 license status in Entra ID\n3. Add user to SharePoint group",
                "sharepoint, access, permissions, entra"
            );

            seedArticle(
                "Network Printer Not Detected: Discovery and Driver Fix",
                "Hardware",
                "All Users",
                "Fix HP and Canon network printers that are invisible to Windows after VLAN changes, IP updates, or driver corruption.",
                "Add Printer via TCP/IP:\n1. Settings > Bluetooth & devices > Printers & scanners > Add device > Not listed\n2. Select 'Add a printer using IP address'\n3. Enter the printer static IP.",
                "1. Windows Settings > Bluetooth & devices > Printers & scanners > Add device > Not listed\n2. Select 'Add a printer using TCP/IP address'\n3. Enter printer static IP\n4. Reinstall HP Universal Print Driver",
                "printer, hardware, network, driver"
            );

            seedArticle(
                "Microsoft Teams Audio Troubleshooting",
                "Software",
                "All Users",
                "Fix Teams meeting audio issues including no sound in meetings, microphone not detected, and speaker routing problems.",
                "Device Settings Reset: Teams > Settings > Devices > Speaker. Set specific speaker device instead of System Default.\n\nCache Clear: Delete %appdata%\\Microsoft\\Teams cache and restart.",
                "1. Teams > Settings > Devices > Speaker. Set explicit speaker\n2. Clear Teams cache in %appdata%\\Microsoft\\Teams\n3. Restart Teams and rejoin call",
                "teams, audio, meetings, software"
            );
        } else {
            // Ensure versions exist for existing articles
            List<Article> existing = articleRepository.findAll();
            for (Article a : existing) {
                if (articleVersionRepository.countByArticleId(a.getId()) == 0) {
                    ArticleVersion v1 = new ArticleVersion(
                        a.getId(),
                        a.getCurrentVersion() != null ? a.getCurrentVersion() : 1,
                        a.getTitle(),
                        a.getCategory(),
                        a.getContent(),
                        a.getTroubleshootingSteps(),
                        a.getTags(),
                        "Initial publication",
                        a.getStatus() != null ? a.getStatus() : "Published",
                        a.getCreatedBy() != null ? a.getCreatedBy() : "Administrator"
                    );
                    articleVersionRepository.save(v1);
                }
            }
        }
    }

    private void seedArticle(String title, String category, String audience, String preview,
                              String content, String troubleshooting, String tags) {
        Article a = new Article(title, category, audience, preview, content, tags, "Published");
        a.setTroubleshootingSteps(troubleshooting);
        a.setCurrentVersion(1);
        a.setCreatedBy("Administrator");
        a.setUpdatedBy("Administrator");
        a.setCreatedAt(LocalDateTime.now().minusDays(5));
        a.setUpdatedAt(LocalDateTime.now().minusDays(5));
        Article saved = articleRepository.save(a);

        ArticleVersion v1 = new ArticleVersion(
            saved.getId(), 1, title, category, content, troubleshooting, tags,
            "Initial publication", "Published", "Administrator"
        );
        v1.setCreatedAt(saved.getCreatedAt());
        articleVersionRepository.save(v1);
    }

    // ─── GET /api/articles — List articles ────────────────────────────────────
    @GetMapping
    public List<Article> getAllArticles() {
        boolean admin = isAdmin();
        if (admin) {
            return articleRepository.findAll();
        }
        // Non-admins see only Published articles
        return articleRepository.findAll().stream()
                .filter(a -> "Published".equalsIgnoreCase(a.getStatus()))
                .toList();
    }

    // ─── GET /api/articles/{id} — View article ───────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Article> getArticleById(@PathVariable(name = "id") Long id) {
        return articleRepository.findById(id)
                .map(article -> {
                    boolean admin = isAdmin();
                    if (!admin && "Draft".equalsIgnoreCase(article.getStatus())) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).<Article>build();
                    }
                    return ResponseEntity.ok(article);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── GET /api/articles/category/{category} ────────────────────────────────
    @GetMapping("/category/{category}")
    public List<Article> getArticlesByCategory(@PathVariable(name = "category") String category) {
        boolean admin = isAdmin();
        return articleRepository.findByCategory(category).stream()
                .filter(a -> admin || "Published".equalsIgnoreCase(a.getStatus()))
                .toList();
    }

    // ─── POST /api/articles — Create article (Admin only) ─────────────────────
    @PostMapping
    public ResponseEntity<?> createArticle(@RequestBody Article article) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can create Knowledge Base articles."));
        }

        String caller = getAuthUsername();
        article.setCreatedBy(caller != null ? caller : "Administrator");
        article.setUpdatedBy(caller != null ? caller : "Administrator");
        article.setCurrentVersion(1);
        article.setCreatedAt(LocalDateTime.now());
        article.setUpdatedAt(LocalDateTime.now());
        if (article.getStatus() == null || article.getStatus().isBlank()) {
            article.setStatus("Published");
        }
        if (article.getViews() == null) article.setViews(0);
        if (article.getHelpful() == null) article.setHelpful(90);

        Article saved = articleRepository.save(article);

        // Record initial version 1
        ArticleVersion v1 = new ArticleVersion(
            saved.getId(), 1, saved.getTitle(), saved.getCategory(), saved.getContent(),
            saved.getTroubleshootingSteps(), saved.getTags(), "Initial publication",
            saved.getStatus(), caller != null ? caller : "Administrator"
        );
        articleVersionRepository.save(v1);

        auditLogService.log(caller != null ? caller : "system", getAuthRole(), "ARTICLE_CREATE",
                "Article", String.valueOf(saved.getId()), null, saved.getTitle(), "Created new article");

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ─── PUT /api/articles/{id} — Edit / Publish article (Admin only) ─────────
    @PutMapping("/{id}")
    public ResponseEntity<?> updateArticle(@PathVariable(name = "id") Long id, @RequestBody Map<String, Object> payload) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "You do not have permission to edit Knowledge Base articles."));
        }

        return articleRepository.findById(id)
                .map(article -> {
                    String caller = getAuthUsername();
                    String oldTitle = article.getTitle();

                    if (payload.containsKey("title") && payload.get("title") != null) article.setTitle((String) payload.get("title"));
                    if (payload.containsKey("category") && payload.get("category") != null) article.setCategory((String) payload.get("category"));
                    if (payload.containsKey("audience") && payload.get("audience") != null) article.setAudience((String) payload.get("audience"));
                    if (payload.containsKey("preview") && payload.get("preview") != null) article.setPreview((String) payload.get("preview"));
                    if (payload.containsKey("content") && payload.get("content") != null) article.setContent((String) payload.get("content"));
                    if (payload.containsKey("troubleshootingSteps") && payload.get("troubleshootingSteps") != null) article.setTroubleshootingSteps((String) payload.get("troubleshootingSteps"));
                    if (payload.containsKey("relatedIssues") && payload.get("relatedIssues") != null) article.setRelatedIssues((String) payload.get("relatedIssues"));
                    if (payload.containsKey("tags") && payload.get("tags") != null) article.setTags((String) payload.get("tags"));
                    if (payload.containsKey("status") && payload.get("status") != null) article.setStatus((String) payload.get("status"));

                    // Increment version
                    int nextVer = (article.getCurrentVersion() != null ? article.getCurrentVersion() : 1) + 1;
                    article.setCurrentVersion(nextVer);
                    article.setUpdatedBy(caller != null ? caller : "Administrator");
                    article.setUpdatedAt(LocalDateTime.now());

                    // Clear draft on publish/update
                    article.setHasDraft(false);
                    article.setDraftTitle(null);
                    article.setDraftCategory(null);
                    article.setDraftTags(null);
                    article.setDraftContent(null);
                    article.setDraftTroubleshootingSteps(null);

                    Article saved = articleRepository.save(article);

                    String changeSummary = payload.containsKey("changeSummary") && payload.get("changeSummary") != null
                            ? (String) payload.get("changeSummary")
                            : "Updated article content";

                    ArticleVersion newVer = new ArticleVersion(
                        saved.getId(), nextVer, saved.getTitle(), saved.getCategory(),
                        saved.getContent(), saved.getTroubleshootingSteps(), saved.getTags(),
                        changeSummary, saved.getStatus(), caller != null ? caller : "Administrator"
                    );
                    articleVersionRepository.save(newVer);

                    auditLogService.log(caller != null ? caller : "system", getAuthRole(), "ARTICLE_EDIT",
                            "Article", String.valueOf(saved.getId()), oldTitle, saved.getTitle(), changeSummary);

                    return ResponseEntity.ok((Object) saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── POST /api/articles/{id}/draft — Save Draft / Autosave (Admin only) ──
    @PostMapping("/{id}/draft")
    public ResponseEntity<?> saveDraft(@PathVariable(name = "id") Long id, @RequestBody Map<String, String> draftPayload) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can save drafts."));
        }

        return articleRepository.findById(id)
                .map(article -> {
                    String caller = getAuthUsername();

                    if (draftPayload.containsKey("title")) article.setDraftTitle(draftPayload.get("title"));
                    if (draftPayload.containsKey("category")) article.setDraftCategory(draftPayload.get("category"));
                    if (draftPayload.containsKey("tags")) article.setDraftTags(draftPayload.get("tags"));
                    if (draftPayload.containsKey("content")) article.setDraftContent(draftPayload.get("content"));
                    if (draftPayload.containsKey("troubleshootingSteps")) article.setDraftTroubleshootingSteps(draftPayload.get("troubleshootingSteps"));

                    article.setHasDraft(true);
                    article.setDraftUpdatedAt(LocalDateTime.now());
                    article.setUpdatedBy(caller != null ? caller : "Administrator");

                    Article saved = articleRepository.save(article);

                    auditLogService.log(caller != null ? caller : "system", getAuthRole(), "ARTICLE_DRAFT_SAVE",
                            "Article", String.valueOf(saved.getId()), null, "Draft v" + saved.getCurrentVersion(), "Autosaved draft changes");

                    return ResponseEntity.ok((Object) saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── POST /api/articles/{id}/publish — Publish Draft Changes (Admin only) ─
    @PostMapping("/{id}/publish")
    public ResponseEntity<?> publishDraft(@PathVariable(name = "id") Long id, @RequestBody(required = false) Map<String, String> body) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can publish articles."));
        }

        return articleRepository.findById(id)
                .map(article -> {
                    String caller = getAuthUsername();

                    // Apply draft fields to main fields if present
                    if (article.getDraftTitle() != null && !article.getDraftTitle().isBlank()) article.setTitle(article.getDraftTitle());
                    if (article.getDraftCategory() != null && !article.getDraftCategory().isBlank()) article.setCategory(article.getDraftCategory());
                    if (article.getDraftTags() != null) article.setTags(article.getDraftTags());
                    if (article.getDraftContent() != null && !article.getDraftContent().isBlank()) article.setContent(article.getDraftContent());
                    if (article.getDraftTroubleshootingSteps() != null) article.setTroubleshootingSteps(article.getDraftTroubleshootingSteps());

                    // Or apply body overrides if supplied directly
                    if (body != null) {
                        if (body.containsKey("title") && body.get("title") != null) article.setTitle(body.get("title"));
                        if (body.containsKey("category") && body.get("category") != null) article.setCategory(body.get("category"));
                        if (body.containsKey("content") && body.get("content") != null) article.setContent(body.get("content"));
                        if (body.containsKey("troubleshootingSteps") && body.get("troubleshootingSteps") != null) article.setTroubleshootingSteps(body.get("troubleshootingSteps"));
                        if (body.containsKey("tags") && body.get("tags") != null) article.setTags(body.get("tags"));
                    }

                    article.setStatus("Published");
                    int nextVer = (article.getCurrentVersion() != null ? article.getCurrentVersion() : 1) + 1;
                    article.setCurrentVersion(nextVer);
                    article.setUpdatedBy(caller != null ? caller : "Administrator");
                    article.setUpdatedAt(LocalDateTime.now());

                    // Clear draft
                    article.setHasDraft(false);
                    article.setDraftTitle(null);
                    article.setDraftCategory(null);
                    article.setDraftTags(null);
                    article.setDraftContent(null);
                    article.setDraftTroubleshootingSteps(null);

                    Article saved = articleRepository.save(article);

                    String changeSummary = (body != null && body.containsKey("changeSummary"))
                            ? body.get("changeSummary")
                            : "Published changes for version " + nextVer;

                    ArticleVersion newVer = new ArticleVersion(
                        saved.getId(), nextVer, saved.getTitle(), saved.getCategory(),
                        saved.getContent(), saved.getTroubleshootingSteps(), saved.getTags(),
                        changeSummary, "Published", caller != null ? caller : "Administrator"
                    );
                    articleVersionRepository.save(newVer);

                    auditLogService.log(caller != null ? caller : "system", getAuthRole(), "ARTICLE_PUBLISH",
                            "Article", String.valueOf(saved.getId()), "v" + (nextVer - 1), "v" + nextVer, changeSummary);

                    return ResponseEntity.ok((Object) saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── GET /api/articles/{id}/versions — View Version History (Admin only) ──
    @GetMapping("/{id}/versions")
    public ResponseEntity<?> getArticleVersions(@PathVariable(name = "id") Long id) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can view article version history."));
        }

        if (!articleRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        List<ArticleVersion> versions = articleVersionRepository.findByArticleIdOrderByVersionNumberDesc(id);
        return ResponseEntity.ok(versions);
    }

    // ─── GET /api/articles/{id}/versions/{versionId} — Version detail ─────────
    @GetMapping("/{id}/versions/{versionId}")
    public ResponseEntity<?> getArticleVersionDetail(@PathVariable(name = "id") Long id,
                                                    @PathVariable(name = "versionId") Long versionId) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can view version details."));
        }

        return articleVersionRepository.findById(versionId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── POST /api/articles/{id}/versions/{versionId}/restore — Restore Version
    @PostMapping("/{id}/versions/{versionId}/restore")
    public ResponseEntity<?> restoreArticleVersion(@PathVariable(name = "id") Long id,
                                                   @PathVariable(name = "versionId") Long versionId) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can restore article versions."));
        }

        Optional<Article> articleOpt = articleRepository.findById(id);
        if (articleOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<ArticleVersion> targetVerOpt = articleVersionRepository.findById(versionId);
        if (targetVerOpt.isEmpty() || !targetVerOpt.get().getArticleId().equals(id)) {
            return ResponseEntity.badRequest().body("Version not found for this article");
        }

        Article article = articleOpt.get();
        ArticleVersion targetVersion = targetVerOpt.get();
        String caller = getAuthUsername();

        int oldVer = article.getCurrentVersion() != null ? article.getCurrentVersion() : 1;
        int nextVer = oldVer + 1;

        // Restore content into article
        article.setTitle(targetVersion.getTitle());
        article.setCategory(targetVersion.getCategory());
        article.setContent(targetVersion.getContent());
        article.setTroubleshootingSteps(targetVersion.getTroubleshootingSteps());
        article.setTags(targetVersion.getTags());
        article.setStatus("Published");
        article.setCurrentVersion(nextVer);
        article.setUpdatedBy(caller != null ? caller : "Administrator");
        article.setUpdatedAt(LocalDateTime.now());
        article.setHasDraft(false);

        Article saved = articleRepository.save(article);

        // DO NOT delete old versions: create a new version based on restored content
        String summary = "Restored content from Version " + targetVersion.getVersionNumber();
        ArticleVersion restoredVersionRecord = new ArticleVersion(
            saved.getId(), nextVer, saved.getTitle(), saved.getCategory(),
            saved.getContent(), saved.getTroubleshootingSteps(), saved.getTags(),
            summary, "Published", caller != null ? caller : "Administrator"
        );
        articleVersionRepository.save(restoredVersionRecord);

        auditLogService.log(caller != null ? caller : "system", getAuthRole(), "VERSION_RESTORE",
                "Article", String.valueOf(saved.getId()), "Version " + oldVer, "Version " + nextVer, summary);

        return ResponseEntity.ok(saved);
    }

    // ─── DELETE /api/articles/{id} — Delete / Archive article (Admin only) ─────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteArticle(@PathVariable(name = "id") Long id) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can delete articles."));
        }

        return articleRepository.findById(id)
                .map(article -> {
                    String caller = getAuthUsername();
                    articleRepository.deleteById(id);
                    auditLogService.log(caller != null ? caller : "system", getAuthRole(), "ARTICLE_DELETE",
                            "Article", String.valueOf(id), article.getTitle(), null, "Article deleted by Administrator");
                    return ResponseEntity.noContent().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
