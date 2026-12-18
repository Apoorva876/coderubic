
"use strict";

// ========================================
// CODERUBRIC - MAIN JAVASCRIPT
// ========================================

const API_BASE = "http://127.0.0.1:8000";

// ========================================
// REPOSITORY ELEMENTS
// ========================================

const button = document.getElementById("analyzeBtn");
const input = document.getElementById("repoUrl");
const status = document.getElementById("status");
const panel = document.getElementById("repositoryPanel");

let currentRepository = null;

// Repository Explorer
const repositoryButton = document.getElementById("repositoryAnalysis");
const treeExplorer = document.getElementById("treeExplorer");
const treeContainer = document.getElementById("treeContainer");
const treeStatus = document.getElementById("treeStatus");

// File Viewer
const fileViewer = document.getElementById("fileViewer");
const selectedFileName = document.getElementById("selectedFileName");
const selectedFilePath = document.getElementById("selectedFilePath");
const fileSize = document.getElementById("fileSize");
const fileContent = document.getElementById("fileContent");

// Architecture
const architectureResults = document.getElementById("architectureResults");
const architectureStatus = document.getElementById("architectureStatus");

// Gemini AI Analysis
const aiAnalysisResults = document.getElementById("aiAnalysisResults");
const aiAnalysisStatus = document.getElementById("aiAnalysisStatus");
const aiAnalysisContent = document.getElementById("aiAnalysisContent");
const aiAnalysisFiles = document.getElementById("aiAnalysisFiles");

// Quality Review
const qualitySection = document.getElementById("qualitySection");
const runCodeReviewBtn = document.getElementById("runCodeReviewBtn");
const qualityReviewStatus = document.getElementById("qualityReviewStatus");
const qualityScore = document.getElementById("qualityScore");
const qualityScoreLabel = document.getElementById("qualityScoreLabel");
const criticalIssues = document.getElementById("criticalIssues");
const warningIssues = document.getElementById("warningIssues");
const suggestionIssues = document.getElementById("suggestionIssues");
const qualityFindings = document.getElementById("qualityFindings");

// ========================================
// COMMON HELPERS
// ========================================

async function fetchJSON(url, options = {}) {
    const token = sessionStorage.getItem("coderubric_access_token");

    const headers = new Headers(options.headers || {});

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        if (response.status === 401) {
            sessionStorage.removeItem("coderubric_access_token");
        }

        const detail = data.detail || data.message;

        throw new Error(
            Array.isArray(detail)
                ? detail.map(item => item.msg || JSON.stringify(item)).join(", ")
                : detail || `Request failed (${response.status}).`
        );
    }

    return data;
}

function setText(element, value) {
    if (element) {
        element.textContent = value ?? "";
    }
}

function showMessage(container, message) {
    if (!container) return;

    container.replaceChildren();

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    container.appendChild(paragraph);
}

function resetQualityReview() {
    setText(qualityScore, "--");
    setText(qualityScoreLabel, "Awaiting analysis");
    setText(criticalIssues, "0");
    setText(warningIssues, "0");
    setText(suggestionIssues, "0");

    setText(
        qualityReviewStatus,
        "Ready to analyze your repository."
    );

    showMessage(
        qualityFindings,
        "Run an AI review to see findings."
    );

    if (runCodeReviewBtn) {
        runCodeReviewBtn.disabled = false;
        runCodeReviewBtn.textContent = "✦ Run AI Code Review";
    }
}

// ========================================
// ARCHITECTURE LISTS
// ========================================

function renderArchitectureList(elementId, items) {
    const container = document.getElementById(elementId);

    if (!container) return;

    container.replaceChildren();

    if (!Array.isArray(items) || items.length === 0) {
        showMessage(container, "Not detected");
        return;
    }

    items.forEach(item => {
        const tag = document.createElement("span");
        tag.className = "architecture-item";
        tag.textContent = String(item);

        container.appendChild(tag);
    });
}

function renderApiRoutes(routes) {
    const container = document.getElementById("apiRoutes");

    if (!container) return;

    container.replaceChildren();

    if (!Array.isArray(routes) || routes.length === 0) {
        showMessage(container, "No API routes detected.");
        return;
    }

    routes.forEach(route => {
        const row = document.createElement("div");
        row.className = "api-route";

        const method = document.createElement("span");
        method.className = "api-method";
        method.textContent = route.method || "ROUTE";

        const path = document.createElement("span");
        path.className = "api-path";
        path.textContent = route.route || "Unknown path";

        row.append(method, path);
        container.appendChild(row);
    });
}

function renderBackendComponents(components) {
    const container = document.getElementById("backendComponents");

    if (!container) return;

    container.replaceChildren();

    if (!Array.isArray(components) || components.length === 0) {
        showMessage(container, "No backend components detected.");
        return;
    }

    components.forEach(component => {
        const card = document.createElement("div");
        card.className = "architecture-detail";

        const name = document.createElement("h4");
        name.textContent = component.name || "Unknown component";

        const file = document.createElement("p");
        file.textContent = "File: " + (component.file || "Unknown");

        const responsibilities = document.createElement("p");
        responsibilities.textContent =
            "Responsibilities: " +
            (component.responsibilities || "Not identified");

        card.append(name, file, responsibilities);
        container.appendChild(card);
    });
}

function renderDatabaseFiles(files) {
    const container = document.getElementById("databaseFiles");

    if (!container) return;

    container.replaceChildren();

    if (!Array.isArray(files) || files.length === 0) {
        showMessage(container, "No database connection files detected.");
        return;
    }

    files.forEach(item => {
        const row = document.createElement("div");
        row.className = "architecture-detail";

        const file = document.createElement("h4");
        file.textContent = item.file || "Unknown file";

        const reason = document.createElement("p");
        reason.textContent = item.reason || "Database-related file";

        row.append(file, reason);
        container.appendChild(row);
    });
}

function renderComponentRelationships(relationships) {
    const container = document.getElementById("componentRelationships");

    if (!container) return;

    container.replaceChildren();

    if (!Array.isArray(relationships) || relationships.length === 0) {
        showMessage(container, "No component relationships detected.");
        return;
    }

    relationships.forEach(item => {
        const row = document.createElement("div");
        row.className = "architecture-detail";

        const relationship = document.createElement("p");
        relationship.textContent =
            `${item.source || "Unknown"} → ${item.target || "Unknown"}`;

        const type = document.createElement("p");
        type.textContent =
            "Relationship: " + (item.type || "Not specified");

        row.append(relationship, type);
        container.appendChild(row);
    });
}

// ========================================
// ARCHITECTURE DIAGRAM
// ========================================


function renderArchitectureDiagram(architecture) {
    const container = document.getElementById("architectureDiagram");

    if (!container) return;

    container.replaceChildren();
    architecture = architecture || {};

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");

    svg.setAttribute("viewBox", "0 0 900 500");
    svg.setAttribute("role", "img");
    svg.setAttribute(
        "aria-label",
        "CodeRubric architecture: frontend communicates with FastAPI backend, which connects to GitHub, Gemini AI and SQLite."
    );
    svg.setAttribute("class", "architecture-flow-svg");

    // Arrow definitions
    const defs = document.createElementNS(svgNS, "defs");
    const marker = document.createElementNS(svgNS, "marker");

    marker.setAttribute("id", "architectureArrow");
    marker.setAttribute("markerWidth", "10");
    marker.setAttribute("markerHeight", "10");
    marker.setAttribute("refX", "8");
    marker.setAttribute("refY", "3");
    marker.setAttribute("orient", "auto");

    const arrowHead = document.createElementNS(svgNS, "path");
    arrowHead.setAttribute("d", "M0,0 L0,6 L9,3 z");
    arrowHead.setAttribute("fill", "#94a3b8");

    marker.appendChild(arrowHead);
    defs.appendChild(marker);
    svg.appendChild(defs);

    // Reusable SVG text helper
    function addText(x, y, value, className, anchor = "middle") {
        const text = document.createElementNS(svgNS, "text");
        text.setAttribute("x", String(x));
        text.setAttribute("y", String(y));
        text.setAttribute("class", className);
        text.setAttribute("text-anchor", anchor);
        text.textContent = value;
        svg.appendChild(text);
        return text;
    }

    // Reusable architecture node
    function addNode(x, y, width, height, title, details, color, subtitle) {
        const group = document.createElementNS(svgNS, "g");

        const rect = document.createElementNS(svgNS, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y);
        rect.setAttribute("width", width);
        rect.setAttribute("height", height);
        rect.setAttribute("rx", "14");
        rect.setAttribute("class", "architecture-node-box");
        rect.setAttribute("stroke", color);

        group.appendChild(rect);

        const heading = document.createElementNS(svgNS, "text");
        heading.setAttribute("x", x + width / 2);
        heading.setAttribute("y", y + 30);
        heading.setAttribute("class", "architecture-node-heading");
        heading.setAttribute("text-anchor", "middle");
        heading.textContent = title;
        group.appendChild(heading);

        const sub = document.createElementNS(svgNS, "text");
        sub.setAttribute("x", x + width / 2);
        sub.setAttribute("y", y + 52);
        sub.setAttribute("class", "architecture-node-subtitle");
        sub.setAttribute("text-anchor", "middle");
        sub.textContent = subtitle;
        group.appendChild(sub);

        const safeDetails = Array.isArray(details) && details.length
            ? details.slice(0, 3).map(item => String(item))
            : ["Not detected"];

        safeDetails.forEach((detail, index) => {
            const line = document.createElementNS(svgNS, "text");
            line.setAttribute("x", x + width / 2);
            line.setAttribute("y", y + 76 + index * 17);
            line.setAttribute("class", "architecture-node-detail");
            line.setAttribute("text-anchor", "middle");
            line.textContent = detail.length > 34
                ? detail.slice(0, 31) + "..."
                : detail;
            group.appendChild(line);
        });

        svg.appendChild(group);
    }

    // Reusable labeled connection
    function addConnection(x1, y1, x2, y2, label, labelX, labelY) {
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", x1);
        line.setAttribute("y1", y1);
        line.setAttribute("x2", x2);
        line.setAttribute("y2", y2);
        line.setAttribute("class", "architecture-flow-line");
        line.setAttribute("marker-end", "url(#architectureArrow)");
        svg.appendChild(line);

        addText(labelX, labelY, label, "architecture-flow-label");
    }

    // Main application nodes
    addNode(
        35, 35, 250, 125,
        "FRONTEND",
        architecture.frontend,
        "#3b82f6",
        "User interface"
    );

    addNode(
        325, 35, 250, 125,
        "FASTAPI BACKEND",
        architecture.backend_components?.length
            ? architecture.backend_components
            : architecture.backend,
        "#a78bfa",
        "Application logic and REST endpoints"
    );

    // Frontend to backend connection
    addConnection(
        285, 98, 325, 98,
        "HTTP / JSON",
        305, 83
    );

    // Backend to external services and database
    addConnection(
        450, 160, 155, 285,
        "GitHub API",
        245, 220
    );

    addConnection(
        450, 160, 450, 285,
        "AI analysis",
        490, 225
    );

    addConnection(
        450, 160, 745, 285,
        "Database queries",
        665, 220
    );

    // Service and storage nodes
    addNode(
        35, 300, 240, 125,
        "GITHUB REST API",
        ["Repository data", "Source files", "Pull requests"],
        "#38bdf8",
        "External service"
    );

    addNode(
        330, 300, 240, 125,
        "GEMINI AI",
        ["Code analysis", "Review suggestions", "AI responses"],
        "#c084fc",
        "External AI service"
    );

    addNode(
        625, 300, 240, 125,
        "SQLITE DATABASE",
        architecture.databases,
        "#34d399",
        "Local data storage"
    );

    // Diagram heading and explanatory footer
    addText(
        450, 475,
        "CodeRubric application flow: Request → Processing → External services / Storage",
        "architecture-flow-footer"
    );

    container.appendChild(svg);
}

// ========================================
// ANALYTICS DASHBOARD
// ========================================

let languageDistributionChart = null;

function renderAnalytics(data) {
    const section = document.getElementById("analyticsSection");

    if (!section) return;

    section.hidden = false;

    const summary = data.summary || {};
    const architecture = data.architecture || {};
    const distribution = architecture.language_distribution || [];

    setText(
        document.getElementById("analyticsTotalFiles"),
        summary.total_files ?? 0
    );

    setText(
        document.getElementById("analyticsInspectedFiles"),
        summary.files_inspected ?? 0
    );

    setText(
        document.getElementById("analyticsLanguages"),
        summary.total_languages_detected ?? 0
    );

    setText(
        document.getElementById("analyticsApiRoutes"),
        summary.total_api_routes_detected ?? 0
    );

    const canvas = document.getElementById("languageChart");

    if (canvas && typeof Chart !== "undefined") {
        if (languageDistributionChart) {
            languageDistributionChart.destroy();
        }

        const labels = distribution.map(item => "." + item.extension);
        const counts = distribution.map(item => item.count);

        languageDistributionChart = new Chart(canvas, {
            type: "doughnut",
            data: {
                labels: labels.length ? labels : ["No languages detected"],
                datasets: [{
                    data: counts.length ? counts : [1],
                    backgroundColor: [
                        "#818cf8",
                        "#38bdf8",
                        "#34d399",
                        "#fbbf24",
                        "#f472b6",
                        "#a78bfa",
                        "#fb923c",
                        "#2dd4bf",
                        "#60a5fa",
                        "#e879f9"
                    ],
                    borderWidth: 0,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#cbd5e1",
                            padding: 16
                        }
                    }
                }
            }
        });
    }

    const technologyContainer =
        document.getElementById("technologyOverview");

    if (technologyContainer) {
        technologyContainer.replaceChildren();

        const technologies = [
            { label: "Frontend", values: architecture.frontend },
            { label: "Backend", values: architecture.backend },
            { label: "Frameworks", values: architecture.frameworks },
            { label: "Databases", values: architecture.databases }
        ];

        technologies.forEach(item => {
            const row = document.createElement("div");
            row.className = "technology-item";

            const label = document.createElement("span");
            label.textContent = item.label;

            const value = document.createElement("strong");
            value.textContent =
                Array.isArray(item.values) && item.values.length
                    ? item.values.join(", ")
                    : "Not detected";

            row.append(label, value);
            technologyContainer.appendChild(row);
        });
    }
}

// ========================================
// LOAD REVIEW ANALYTICS
// ========================================

async function loadReviewAnalytics() {
    const status = document.getElementById("reviewAnalyticsStatus");

    if (status) {
        status.textContent = "Loading review analytics...";
    }

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/analytics`
        );
        console.log("AI Analysis response:", data);
console.log("AI Analysis response keys:", Object.keys(data));

        if (!data.success) {
            throw new Error("Could not load analytics data.");
        }

        renderReviewAnalytics(data);

        if (status) {
            status.textContent = "Review analytics loaded successfully.";
        }

    } catch (error) {
        if (status) {
            status.textContent =
                "Unable to load review analytics: " + error.message;
        }
    }
}

// ========================================
// RENDER REVIEW ANALYTICS
// ========================================

let severityChartInstance = null;
let reviewActivityChartInstance = null;

function renderReviewAnalytics(data) {
    const overview = data.overview || {};
    const severity = data.severity_distribution || {};

    setText(
        document.getElementById("reviewAnalyticsTotal"),
        overview.total_reviews ?? 0
    );

    setText(
        document.getElementById("reviewAnalyticsRepositories"),
        overview.repositories_analyzed ?? 0
    );

    setText(
        document.getElementById("reviewAnalyticsScore"),
        overview.average_quality_score ?? 0
    );

    setText(
        document.getElementById("reviewAnalyticsFindings"),
        overview.total_findings ?? 0
    );

    // Severity distribution chart
    const severityCanvas = document.getElementById("severityChart");

    if (severityCanvas && typeof Chart !== "undefined") {
        if (severityChartInstance) {
            severityChartInstance.destroy();
        }

        severityChartInstance = new Chart(severityCanvas, {
            type: "doughnut",
            data: {
                labels: ["Critical", "Warnings", "Suggestions"],
                datasets: [{
                    data: [
                        severity.critical || 0,
                        severity.warning || 0,
                        severity.suggestion || 0
                    ],
                    backgroundColor: [
                        "#ef4444",
                        "#f59e0b",
                        "#38bdf8"
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#cbd5e1",
                            padding: 16
                        }
                    }
                }
            }
        });
    }

    // Review activity chart
    const activityCanvas =
        document.getElementById("reviewActivityChart");

    if (activityCanvas && typeof Chart !== "undefined") {
        if (reviewActivityChartInstance) {
            reviewActivityChartInstance.destroy();
        }

        const activity = data.daily_activity || [];

        reviewActivityChartInstance = new Chart(activityCanvas, {
            type: "line",
            data: {
                labels: activity.map(item => item.date),
                datasets: [{
                    label: "Reviews",
                    data: activity.map(item => item.reviews),
                    borderColor: "#818cf8",
                    backgroundColor: "rgba(129, 140, 248, 0.15)",
                    fill: true,
                    tension: 0.35
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: {
                            color: "#cbd5e1"
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: "#94a3b8"
                        },
                        grid: {
                            color: "rgba(148, 163, 184, 0.1)"
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0,
                            color: "#94a3b8"
                        },
                        grid: {
                            color: "rgba(148, 163, 184, 0.1)"
                        }
                    }
                }
            }
        });
    }

    // Repository quality comparison
    const repositoryContainer =
        document.getElementById("analyticsRepositoryList");

    if (repositoryContainer) {
        repositoryContainer.replaceChildren();

        const repositories =
            data.repository_comparison || [];

        if (!repositories.length) {
            repositoryContainer.textContent =
                "No repository review data available yet.";
        }

        repositories.forEach(repository => {
            const row = document.createElement("div");
            row.className = "technology-item";

            const name = document.createElement("span");
            name.textContent = repository.repository;

            const score = document.createElement("strong");
            score.textContent =
                `${repository.average_score}/100`;

            row.append(name, score);
            repositoryContainer.appendChild(row);
        });
    }
}
// ========================================
// LOAD REPOSITORY ARCHITECTURE
// ========================================

async function loadArchitecture() {
    if (!currentRepository || !architectureResults) return;

    architectureResults.hidden = false;

    setText(
        architectureStatus,
        "Analyzing repository architecture..."
    );

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/repository/architecture?url=${encodeURIComponent(currentRepository.url)}`
        );

        const architecture = data.architecture || {};

        renderArchitectureList("frontendTech", architecture.frontend);
        renderArchitectureList("backendTech", architecture.backend);
        renderArchitectureList("databaseTech", architecture.databases);
        renderArchitectureList("frameworkTech", architecture.frameworks);
        renderArchitectureList("languageTech", architecture.languages);
        renderArchitectureList("entryPoints", architecture.entry_points);

        renderApiRoutes(architecture.api_routes);
        renderBackendComponents(architecture.backend_components);
        renderDatabaseFiles(architecture.database_files);
        renderComponentRelationships(architecture.component_relationships);
        renderArchitectureDiagram(architecture);
        renderAnalytics(data);

        setText(
            architectureStatus,
            `Architecture analysis completed. ${data.summary?.total_files ?? 0} files found and ${data.summary?.files_inspected ?? 0} files inspected.`
        );

    } catch (error) {
        setText(
            architectureStatus,
            "Architecture analysis failed: " + error.message
        );
    }
}

// ========================================
// GEMINI AI REPOSITORY ANALYSIS
// ========================================

function renderAIAnalysis(report) {
    if (!aiAnalysisContent) return;

    aiAnalysisContent.replaceChildren();

    const lines = String(report).split("\n");
    let currentList = null;

    lines.forEach(line => {
        const trimmed = line.trim();

        if (!trimmed) {
            currentList = null;
            return;
        }

        const headingMatch = trimmed.match(
            /^(?:#{1,6}\s+|\d+\.\s+)(.+)$/
        );

        if (headingMatch) {
            currentList = null;

            const heading = document.createElement("h3");
            heading.className = "ai-section-heading";
            heading.textContent = headingMatch[1];

            aiAnalysisContent.appendChild(heading);
            return;
        }

        if (/^[-*•]\s+/.test(trimmed)) {
            if (!currentList) {
                currentList = document.createElement("ul");
                currentList.className = "ai-report-list";
                aiAnalysisContent.appendChild(currentList);
            }

            const item = document.createElement("li");
            item.textContent = trimmed.replace(/^[-*•]\s+/, "");

            currentList.appendChild(item);
            return;
        }

        currentList = null;

        const paragraph = document.createElement("p");
        paragraph.className = "ai-report-paragraph";
        paragraph.textContent = trimmed;

        aiAnalysisContent.appendChild(paragraph);
    });
}

async function loadAIAnalysis() {
    if (!currentRepository || !aiAnalysisResults) return;

    aiAnalysisResults.hidden = false;

    setText(
        aiAnalysisStatus,
        "Gemini is analyzing actual repository source code. Please wait..."
    );

    if (aiAnalysisContent) {
        aiAnalysisContent.replaceChildren();
    }

    setText(aiAnalysisFiles, "");

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/repository/ai-analysis?url=${encodeURIComponent(currentRepository.url)}`
        );

        
const analysisText = data.analysis ?? data.report ?? data.ai_analysis;

if (typeof analysisText !== "string" || !analysisText.trim()) {
    throw new Error("Gemini returned an empty analysis.");
}

renderAIAnalysis(analysisText);

const inspectedCount =
    data.files_count ??
    data.inspected_file_count ??
    (Array.isArray(data.files_inspected)
        ? data.files_inspected.length
        : Array.isArray(data.inspected_files)
            ? data.inspected_files.length
            : 0);


        setText(
            aiAnalysisStatus,
            "AI repository analysis completed successfully!"
        );

        setText(
            aiAnalysisFiles,
            "Source files inspected: " + inspectedCount
        );

    } catch (error) {
        setText(
            aiAnalysisStatus,
            "AI analysis failed: " + error.message
        );

        showMessage(
            aiAnalysisContent,
            "Please check the backend server and Gemini API configuration."
        );
    }
}

// ========================================
// AI CODE QUALITY & SECURITY REVIEW
// ========================================

function renderQualityFindings(findings) {
    if (!qualityFindings) return;

    qualityFindings.replaceChildren();

    if (!Array.isArray(findings) || findings.length === 0) {
        showMessage(
            qualityFindings,
            "No review findings were returned."
        );
        return;
    }

    findings.forEach(finding => {
        const card = document.createElement("div");
        card.className = "quality-finding";

        const level = String(
            finding.severity || "suggestion"
        ).toLowerCase();

        const allowedLevels = ["critical", "warning", "suggestion"];
        const safeLevel = allowedLevels.includes(level)
            ? level
            : "suggestion";

        const severity = document.createElement("span");
        severity.className = "finding-meta finding-" + safeLevel;
        severity.textContent = safeLevel.toUpperCase();

        const title = document.createElement("h4");
        title.textContent = finding.title || "Code review finding";

        const file = document.createElement("p");
        file.className = "finding-file";

        file.textContent =
            "File: " + (finding.file || "Not specified") +
            (finding.line ? " | Line: " + finding.line : "");

        const description = document.createElement("p");
        description.textContent =
            finding.description ||
            finding.explanation ||
            "No description provided.";

        const recommendation = document.createElement("p");
        recommendation.textContent =
            "Recommendation: " +
            (finding.recommendation || "No recommendation provided.");

        card.append(
            severity,
            title,
            file,
            description,
            recommendation
        );

        if (finding.evidence) {
            const evidence = document.createElement("p");
            evidence.textContent = "Evidence: " + finding.evidence;
            card.appendChild(evidence);
        }

        qualityFindings.appendChild(card);
    });
}

async function loadCodeReview() {
    if (!currentRepository) {
        setText(
            qualityReviewStatus,
            "Please connect a GitHub repository first."
        );
        return;
    }

    if (!runCodeReviewBtn) {
        console.error("Code review button was not found.");
        return;
    }

    runCodeReviewBtn.disabled = true;
    runCodeReviewBtn.textContent = "Analyzing repository...";

    if (qualitySection) {
        qualitySection.hidden = false;
    }

    setText(
        qualityReviewStatus,
        "Gemini is inspecting repository source code. Please wait..."
    );

    showMessage(qualityFindings, "Review in progress...");

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/repository/code-review?url=${encodeURIComponent(currentRepository.url)}`
        );

        if (data.success === false) {
            throw new Error("The backend could not complete the review.");
        }

        const counts = data.counts || {};

        setText(qualityScore, data.score ?? "--");

        setText(
            qualityScoreLabel,
            data.score_label || "Analysis completed"
        );

        setText(criticalIssues, counts.critical ?? 0);
        setText(warningIssues, counts.warning ?? 0);
        setText(suggestionIssues, counts.suggestion ?? 0);

        renderQualityFindings(data.findings);

        setText(
            qualityReviewStatus,
            `Review completed! ${data.total_findings ?? data.findings?.length ?? 0} findings detected across ${data.files_count ?? 0} inspected files.`
        );

        console.log("Code review completed:", data);

    } catch (error) {
        setText(
            qualityReviewStatus,
            "Code review failed: " + error.message
        );

        showMessage(
            qualityFindings,
            "Unable to complete review. Check the backend server and Gemini API."
        );

        console.error("Code review error:", error);

    } finally {
        runCodeReviewBtn.disabled = false;
        runCodeReviewBtn.textContent = "✦ Run AI Code Review";
    }
}

// Attach the review button event listener
if (runCodeReviewBtn) {
    runCodeReviewBtn.addEventListener("click", loadCodeReview);
} else {
    console.error("HTML element #runCodeReviewBtn was not found.");
}

// ========================================
// CONNECT GITHUB REPOSITORY
// ========================================

if (button) {
    button.addEventListener("click", async () => {
        const url = input?.value.trim() || "";

        if (!url) {
            setText(status, "Please enter a GitHub repository URL.");
            return;
        }

        button.disabled = true;

        if (panel) {
            panel.hidden = true;
        }

        setText(status, "Connecting to GitHub...");
        currentRepository = null;

        try {
            const data = await fetchJSON(
                `${API_BASE}/api/repository?url=${encodeURIComponent(url)}`
            );

            currentRepository = data.repository;

            if (!currentRepository) {
                throw new Error("Repository information was not returned.");
            }

            setText(
                document.getElementById("repoName"),
                currentRepository.full_name
            );

            setText(
                document.getElementById("repoDescription"),
                currentRepository.description || "No description available."
            );

            setText(
                document.getElementById("repoOwner"),
                currentRepository.owner
            );

            setText(
                document.getElementById("repoLanguage"),
                currentRepository.language || "Unknown"
            );

            setText(
                document.getElementById("repoBranch"),
                currentRepository.default_branch
            );

            setText(
                document.getElementById("repoStars"),
                currentRepository.stars
            );

            const repoLink = document.getElementById("repoLink");

            if (repoLink) {
                repoLink.href = currentRepository.url;
            }

            // Reset previous results
            if (treeExplorer) treeExplorer.hidden = true;
            if (treeContainer) treeContainer.replaceChildren();

            setText(treeStatus, "");

            if (fileViewer) fileViewer.hidden = true;
            if (architectureResults) architectureResults.hidden = true;
            if (aiAnalysisResults) aiAnalysisResults.hidden = true;

            if (aiAnalysisContent) {
                aiAnalysisContent.replaceChildren();
            }

            setText(aiAnalysisStatus, "");
            setText(aiAnalysisFiles, "");

            setText(
                fileContent,
                "Click a file to view its source code."
            );

            const analyticsSection =
                document.getElementById("analyticsSection");

            if (analyticsSection) {
                analyticsSection.hidden = true;
            }

            if (qualitySection) {
                qualitySection.hidden = false;
            }

            resetQualityReview();

            if (panel) {
                panel.hidden = false;
            }

            setText(status, "Repository connected successfully!");

        } catch (error) {
            currentRepository = null;
            setText(status, error.message);

        } finally {
            button.disabled = false;
        }
    });
}

// ========================================
// REPOSITORY EXPLORER
// ========================================

if (repositoryButton) {
    repositoryButton.addEventListener("click", async () => {
        if (!currentRepository) {
            setText(status, "Connect a repository first.");
            return;
        }

        const prSectionElement = document.getElementById("prSection");

        if (prSectionElement) {
            prSectionElement.hidden = true;
        }

        repositoryButton.disabled = true;

        if (treeExplorer) {
            treeExplorer.hidden = false;
        }

        setText(treeStatus, "Fetching repository structure...");

        if (treeContainer) {
            treeContainer.replaceChildren();
        }

        if (fileViewer) {
            fileViewer.hidden = true;
        }

        setText(
            status,
            "Loading repository: " + currentRepository.full_name
        );

        try {
            const data = await fetchJSON(
                `${API_BASE}/api/repository/tree?url=${encodeURIComponent(currentRepository.url)}`
            );

            setText(
                document.getElementById("totalFiles"),
                data.total_files
            );

            setText(
                document.getElementById("totalFolders"),
                data.total_folders
            );

            const root = {};

            (data.structure || []).forEach(item => {
                const parts = item.path.split("/");
                let current = root;

                parts.forEach((part, index) => {
                    if (!current[part]) {
                        current[part] = {
                            children: {},
                            isFile: false,
                            path: ""
                        };
                    }

                    if (index === parts.length - 1) {
                        current[part].path = item.path;

                        if (item.type === "blob") {
                            current[part].isFile = true;
                        }
                    }

                    current = current[part].children;
                });
            });

            function renderTree(nodes, container) {
                Object.keys(nodes)
                    .sort((a, b) => {
                        const aFolder =
                            Object.keys(nodes[a].children).length > 0;

                        const bFolder =
                            Object.keys(nodes[b].children).length > 0;

                        if (aFolder !== bFolder) {
                            return aFolder ? -1 : 1;
                        }

                        return a.localeCompare(b);
                    })
                    .forEach(name => {
                        const node = nodes[name];

                        const hasChildren =
                            Object.keys(node.children).length > 0;

                        if (hasChildren) {
                            const details =
                                document.createElement("details");

                            details.className = "tree-folder";

                            const summary =
                                document.createElement("summary");

                            summary.textContent = "📁 " + name;

                            const childContainer =
                                document.createElement("div");

                            childContainer.className = "tree-children";

                            details.append(summary, childContainer);

                            renderTree(node.children, childContainer);

                            container.appendChild(details);

                        } else if (node.isFile) {
                            const file =
                                document.createElement("button");

                            file.type = "button";
                            file.className = "tree-file";
                            file.textContent = "📄 " + name;
                            file.dataset.path = node.path;

                            container.appendChild(file);
                        }
                    });
            }

            if (!treeContainer) {
                throw new Error("Repository tree container was not found.");
            }

            renderTree(root, treeContainer);

            await loadArchitecture();
            await loadAIAnalysis();

            setText(
                treeStatus,
                data.truncated
                    ? "Warning: GitHub returned a truncated repository tree."
                    : "Repository structure loaded successfully!"
            );

            setText(
                status,
                "Repository explorer ready: " + currentRepository.full_name
            );

            treeExplorer?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {
            setText(treeStatus, error.message);
            setText(status, "Repository analysis could not load.");

        } finally {
            repositoryButton.disabled = false;
        }
    });
}

// ========================================
// SOURCE CODE FILE VIEWER
// ========================================

if (treeContainer) {
    treeContainer.addEventListener("click", async event => {
        const fileButton = event.target.closest(".tree-file");

        if (!fileButton || !currentRepository) return;

        const path = fileButton.dataset.path;

        if (!path) return;

        if (fileViewer) {
            fileViewer.hidden = false;
        }

        setText(selectedFileName, path.split("/").pop());
        setText(selectedFilePath, path);
        setText(fileSize, "");
        setText(fileContent, "Loading file content...");

        treeContainer.querySelectorAll(".tree-file").forEach(file => {
            file.disabled = true;
        });

        try {
            const data = await fetchJSON(
                `${API_BASE}/api/repository/file?url=${encodeURIComponent(currentRepository.url)}&path=${encodeURIComponent(path)}`
            );

            setText(fileContent, data.content);

            setText(
                fileSize,
                `${Number(data.size || 0).toLocaleString()} bytes`
            );

            setText(status, "File loaded: " + path);

            fileViewer?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {
            setText(fileContent, "Error: " + error.message);
            setText(status, error.message);

        } finally {
            treeContainer.querySelectorAll(".tree-file").forEach(file => {
                file.disabled = false;
            });
        }
    });
}
// ========================================
// AUTOMATED PULL REQUEST DISCOVERY
// ========================================

const prDiscoveryRepoUrl =
    document.getElementById("prDiscoveryRepoUrl");

const loadPullRequestsButton =
    document.getElementById("loadPullRequests");

const prDiscoveryList =
    document.getElementById("prDiscoveryList");

const prDiscoveryStatus =
    document.getElementById("prDiscoveryStatus");

const prDiscoveryCount =
    document.getElementById("prDiscoveryCount");

const prFilterButtons =
    document.querySelectorAll(".pr-filter");

let currentPRState = "open";
let discoveredPullRequests = [];

function setPRDiscoveryStatus(message) {
    if (prDiscoveryStatus) {
        prDiscoveryStatus.textContent = message;
    }
}

// Load pull requests from GitHub
async function loadRepositoryPullRequests() {
    const repositoryUrl =
        prDiscoveryRepoUrl?.value.trim() || "";

    if (!repositoryUrl) {
        setPRDiscoveryStatus("Please enter a GitHub repository URL.");
        prDiscoveryRepoUrl?.focus();
        return;
    }

    if (!isValidGitHubRepositoryUrl(repositoryUrl)) {
        setPRDiscoveryStatus(
            "Enter a valid URL, such as https://github.com/owner/repository"
        );
        prDiscoveryRepoUrl?.focus();
        return;
    }

    loadPullRequestsButton.disabled = true;
    loadPullRequestsButton.textContent = "Loading...";

    if (prDiscoveryList) {
        prDiscoveryList.replaceChildren();
    }

    setPRDiscoveryStatus("Fetching pull requests from GitHub...");

    try {
        const endpoint =
            `${API_BASE}/api/repository/pull-requests` +
            `?url=${encodeURIComponent(repositoryUrl)}` +
            `&state=${encodeURIComponent(currentPRState)}`;

        const response = await fetch(endpoint, {
    headers: {
        Accept: "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("coderubric_access_token") || ""}`
    }
});

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to fetch pull requests."
            );
        }

        discoveredPullRequests = data.pull_requests || [];

        if (prDiscoveryCount) {
            prDiscoveryCount.textContent =
                `${data.total} pull request(s)`;
        }

        renderDiscoveredPullRequests();

        setPRDiscoveryStatus(
            discoveredPullRequests.length
                ? `Successfully loaded pull requests from ${data.repository}.`
                : `No ${currentPRState} pull requests found.`
        );

    } catch (error) {
        setPRDiscoveryStatus(error.message);

        console.error(
            "Pull request discovery error:",
            error
        );

    } finally {
        loadPullRequestsButton.disabled = false;
        loadPullRequestsButton.textContent = "Load Pull Requests →";
    }
}

// Render discovered PR cards
function renderDiscoveredPullRequests() {
    if (!prDiscoveryList) return;

    prDiscoveryList.replaceChildren();

    discoveredPullRequests.forEach(pr => {
        const card = document.createElement("article");
        card.className = "pr-discovery-item";

        const heading = document.createElement("div");
        heading.className = "pr-discovery-item-heading";

        const title = document.createElement("h4");
        title.textContent = `#${pr.number} ${pr.title}`;

        const state = document.createElement("span");
        state.className = `pr-state-badge ${pr.state}`;
        state.textContent = pr.merged
            ? "Merged"
            : pr.state;

        heading.append(title, state);

        const details = document.createElement("p");
        details.className = "pr-discovery-meta";
        details.textContent =
            `By ${pr.author} · ${pr.head_branch} → ${pr.base_branch}`;

        const date = document.createElement("p");
        date.className = "pr-discovery-date";
        date.textContent =
            `Created: ${new Date(pr.created_at).toLocaleDateString()}`;

        const actions = document.createElement("div");
        actions.className = "pr-discovery-actions";

        const githubLink = document.createElement("a");
        githubLink.href = pr.html_url;
        githubLink.target = "_blank";
        githubLink.rel = "noopener noreferrer";
        githubLink.textContent = "View on GitHub";

        const reviewButton = document.createElement("button");
        reviewButton.type = "button";
        reviewButton.className = "pr-review-btn";
        reviewButton.textContent = "✦ Review with AI";

        reviewButton.addEventListener("click", () => {
            if (prRepoUrl) {
                prRepoUrl.value =
                    prDiscoveryRepoUrl.value.trim();
            }

            if (prNumberInput) {
                prNumberInput.value = pr.number;
            }

            preparePullRequestDashboard();

            if (prReviewStatus) {
                prReviewStatus.textContent =
                    `Ready to review pull request #${pr.number}.`;
            }

            if (continuePRButton) {
                continuePRButton.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }
        });

        actions.append(githubLink, reviewButton);

        card.append(heading, details, date, actions);

        prDiscoveryList.appendChild(card);
    });
}

// Filter buttons
prFilterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentPRState = button.dataset.prState;

        prFilterButtons.forEach(item => {
            item.classList.toggle(
                "active",
                item === button
            );
        });

        loadRepositoryPullRequests();
    });
});

// Load button
if (loadPullRequestsButton) {
    loadPullRequestsButton.addEventListener(
        "click",
        loadRepositoryPullRequests
    );
}


// ========================================
// GITHUB COMMIT HISTORY EXPLORER
// ========================================

const commitRepoUrl = document.getElementById("commitRepoUrl");
const commitBranch = document.getElementById("commitBranch");
const loadCommitsButton = document.getElementById("loadCommitsButton");
const commitStatus = document.getElementById("commitStatus");
const commitRepositoryName = document.getElementById("commitRepositoryName");
const commitCount = document.getElementById("commitCount");
const commitList = document.getElementById("commitList");

async function loadRepositoryCommits() {
    const repositoryUrl = commitRepoUrl?.value.trim() || "";
    const branch = commitBranch?.value.trim() || "";

    if (!repositoryUrl) {
        commitStatus.textContent = "Please enter a GitHub repository URL.";
        commitRepoUrl?.focus();
        return;
    }

    if (!isValidGitHubRepositoryUrl(repositoryUrl)) {
        commitStatus.textContent = "Enter a valid GitHub repository URL.";
        commitRepoUrl?.focus();
        return;
    }

    loadCommitsButton.disabled = true;
    loadCommitsButton.textContent = "Loading commits...";
    commitList.replaceChildren();
    commitStatus.textContent = "Fetching commits from GitHub...";

    try {
        let endpoint =
            `${API_BASE}/api/repository/commits` +
            `?url=${encodeURIComponent(repositoryUrl)}`;

        if (branch) {
            endpoint += `&branch=${encodeURIComponent(branch)}`;
        }

        const data = await fetchJSON(endpoint);

        commitRepositoryName.textContent = data.repository;
        commitCount.textContent = `${data.total} commits`;

        renderRepositoryCommits(data.commits || []);

        commitStatus.textContent = data.total
            ? "Commit history loaded successfully."
            : "No commits found for this repository or branch.";

    } catch (error) {
        commitStatus.textContent = error.message;
        commitRepositoryName.textContent = "Unable to load repository";
        commitCount.textContent = "0 commits";
        console.error("Commit history error:", error);

    } finally {
        loadCommitsButton.disabled = false;
        loadCommitsButton.textContent = "Load Commit History →";
    }
}

function renderRepositoryCommits(commits) {
    commitList.replaceChildren();

    commits.forEach(commit => {
        const card = document.createElement("article");
        card.className = "commit-card";

        const title = document.createElement("h3");
        title.textContent = commit.title;

        const message = document.createElement("p");
        message.className = "commit-message";
        message.textContent = commit.message;

        const details = document.createElement("div");
        details.className = "commit-details";

        const author = document.createElement("span");
        author.textContent = `Author: ${commit.author}`;

        const date = document.createElement("span");
        date.textContent = commit.date
            ? new Date(commit.date).toLocaleString()
            : "Date unavailable";

        const sha = document.createElement("code");
        sha.textContent = commit.short_sha;

        const link = document.createElement("a");
        link.href = commit.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "View Commit on GitHub →";

        details.append(author, date, sha);
        card.append(title, message, details, link);
        commitList.appendChild(card);
    });
}

if (loadCommitsButton) {
    loadCommitsButton.addEventListener("click", loadRepositoryCommits);
}


// ========================================
// END COMMIT HISTORY EXPLORER
// ========================================


// ========================================
// GITHUB BRANCH EXPLORER
// ========================================

const branchRepoUrl =
    document.getElementById("branchRepoUrl");

const loadBranchesButton =
    document.getElementById("loadBranchesButton");

const branchStatus =
    document.getElementById("branchStatus");

const branchRepositoryName =
    document.getElementById("branchRepositoryName");

const branchCount =
    document.getElementById("branchCount");

const branchList =
    document.getElementById("branchList");

async function loadRepositoryBranches() {
    const repositoryUrl = branchRepoUrl?.value.trim() || "";

    if (!repositoryUrl) {
        branchStatus.textContent =
            "Please enter a GitHub repository URL.";

        branchRepoUrl?.focus();
        return;
    }

    if (!isValidGitHubRepositoryUrl(repositoryUrl)) {
        branchStatus.textContent =
            "Enter a valid GitHub repository URL.";

        branchRepoUrl?.focus();
        return;
    }

    loadBranchesButton.disabled = true;
    loadBranchesButton.textContent = "Loading branches...";

    branchList.replaceChildren();

    branchStatus.textContent =
        "Fetching project branches from GitHub...";

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/repository/branches?url=${encodeURIComponent(repositoryUrl)}`
        );

        branchRepositoryName.textContent = data.repository;
        branchCount.textContent = data.total;

        renderRepositoryBranches(data.branches || []);

        branchStatus.textContent = data.total
            ? `Successfully found ${data.total} branches.`
            : "No branches were found.";

    } catch (error) {
        console.error("Branch Explorer error:", error);

        branchStatus.textContent =
            error.message || "Unable to load branches from GitHub.";

        branchRepositoryName.textContent =
            "Unable to load repository";

        branchCount.textContent = "0";

    } finally {
        loadBranchesButton.disabled = false;
        loadBranchesButton.textContent = "Load Branches →";
    }
}

function renderRepositoryBranches(branches) {
    branchList.replaceChildren();

    if (!branches.length) {
        const message = document.createElement("p");

        message.textContent =
            "This repository does not have any branches to display.";

        branchList.appendChild(message);
        return;
    }

    branches.forEach(branch => {
        const card = document.createElement("article");
        card.className = "branch-card";

        const header = document.createElement("div");
        header.className = "branch-card-header";

        const name = document.createElement("h3");
        name.className = "branch-name";
        name.textContent = branch.name;

        const badges = document.createElement("div");
        badges.className = "branch-badges";

        if (branch.is_default) {
            const defaultBadge = document.createElement("span");

            defaultBadge.className = "branch-badge default";
            defaultBadge.textContent = "Main version";

            badges.appendChild(defaultBadge);
        }

        if (branch.protected) {
            const protectedBadge = document.createElement("span");

            protectedBadge.className = "branch-badge protected";
            protectedBadge.textContent = "Extra protection";

            badges.appendChild(protectedBadge);
        }

        header.append(name, badges);

        const description = document.createElement("p");
        description.className = "branch-description";

        if (branch.is_default) {
            description.textContent =
                "GitHub uses this as the project's main version.";
        } else {
            description.textContent =
                "This is a separate version of the project.";
        }

        const protectionInfo = document.createElement("p");
        protectionInfo.className = "branch-protection-info";

        protectionInfo.textContent = branch.protected
            ? "Extra rules help prevent accidental changes."
            : "No extra branch protection is enabled.";

        const commitInfo = document.createElement("p");
        commitInfo.className = "branch-commit-info";

        commitInfo.textContent =
            `Latest code-change ID: ${branch.short_sha}`;

        const actions = document.createElement("div");
        actions.className = "branch-actions";

        const viewLink = document.createElement("a");

        viewLink.href = branch.html_url;
        viewLink.target = "_blank";
        viewLink.rel = "noopener noreferrer";
        viewLink.className = "branch-view-link";
        viewLink.textContent = "View project";

        const commitsButton = document.createElement("button");

        commitsButton.type = "button";
        commitsButton.className = "branch-commits-button";
        commitsButton.textContent = "See code changes";

        commitsButton.addEventListener("click", () => {
            commitRepoUrl.value = repositoryUrl;
            commitBranch.value = branch.name;

            const commitSection =
                document.getElementById("commitSection");

            if (commitSection) {
                commitSection.hidden = false;

                commitSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

            if (loadCommitsButton) {
                loadCommitsButton.click();
            }
        });

        actions.append(viewLink, commitsButton);

        card.append(
            header,
            description,
            protectionInfo,
            commitInfo,
            actions
        );

        branchList.appendChild(card);
    });
}

if (loadBranchesButton) {
    loadBranchesButton.addEventListener(
        "click",
        loadRepositoryBranches
    );
}

// ========================================
// END GITHUB BRANCH EXPLORER
// ========================================


// ========================================
// GITHUB CONTRIBUTORS EXPLORER
// ========================================

const contributorsRepoUrl =
    document.getElementById("contributorsRepoUrl");

const loadContributorsButton =
    document.getElementById("loadContributorsButton");

const contributorsStatus =
    document.getElementById("contributorsStatus");

const contributorsRepositoryName =
    document.getElementById("contributorsRepositoryName");

const contributorsCount =
    document.getElementById("contributorsCount");

const contributorsList =
    document.getElementById("contributorsList");


async function loadRepositoryContributors() {
    const repositoryUrl =
        contributorsRepoUrl?.value.trim() || "";

    if (!repositoryUrl) {
        contributorsStatus.textContent =
            "Please enter a GitHub repository URL.";

        contributorsRepoUrl?.focus();
        return;
    }

    if (!isValidGitHubRepositoryUrl(repositoryUrl)) {
        contributorsStatus.textContent =
            "Enter a valid GitHub repository URL.";

        contributorsRepoUrl?.focus();
        return;
    }

    loadContributorsButton.disabled = true;
    loadContributorsButton.textContent = "Finding contributors...";

    contributorsList.replaceChildren();

    contributorsStatus.textContent =
        "Finding the people who contributed to this project...";

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/repository/contributors?url=${encodeURIComponent(repositoryUrl)}`
        );

        contributorsRepositoryName.textContent =
            data.repository;

        contributorsCount.textContent =
            data.total;

        renderRepositoryContributors(
            data.contributors || []
        );

        contributorsStatus.textContent = data.total
            ? `Successfully found ${data.total} contributors.`
            : "No contributors were found.";

    } catch (error) {
        console.error("Contributors Explorer error:", error);

        contributorsStatus.textContent =
            error.message ||
            "Unable to load contributors from GitHub.";

        contributorsRepositoryName.textContent =
            "Unable to load repository";

        contributorsCount.textContent = "0";

    } finally {
        loadContributorsButton.disabled = false;
        loadContributorsButton.textContent =
            "Find Contributors →";
    }
}


function renderRepositoryContributors(contributors) {
    contributorsList.replaceChildren();

    if (!contributors.length) {
        const message = document.createElement("p");

        message.textContent =
            "No contributors are available to display.";

        contributorsList.appendChild(message);
        return;
    }

    contributors.forEach((contributor, index) => {
        const card = document.createElement("article");

        card.className = "contributor-card";

        const rank = document.createElement("span");

        rank.className = "contributor-rank";
        rank.textContent = `#${index + 1}`;

        const avatar = document.createElement("img");

        avatar.className = "contributor-avatar";
        avatar.src = contributor.avatar_url;
        avatar.alt = `${contributor.username}'s profile picture`;
        avatar.loading = "lazy";

        const information = document.createElement("div");

        information.className = "contributor-information";

        const username = document.createElement("h3");

        username.textContent = contributor.username;

        const contributionText = document.createElement("p");

        contributionText.textContent =
            `${Number(contributor.contributions).toLocaleString()} code contributions`;

        const profileLink = document.createElement("a");

        profileLink.href = contributor.profile_url;
        profileLink.target = "_blank";
        profileLink.rel = "noopener noreferrer";
        profileLink.textContent = "View GitHub profile →";

        information.append(
            username,
            contributionText,
            profileLink
        );

        const contributionBadge =
            document.createElement("span");

        contributionBadge.className =
            "contributor-count";

        contributionBadge.textContent =
            Number(contributor.contributions).toLocaleString();

        card.append(
            rank,
            avatar,
            information,
            contributionBadge
        );

        contributorsList.appendChild(card);
    });
}


if (loadContributorsButton) {
    loadContributorsButton.addEventListener(
        "click",
        loadRepositoryContributors
    );
}

// ========================================
// END GITHUB CONTRIBUTORS EXPLORER
// ========================================

// ========================================
// GITHUB RELEASES EXPLORER
// ========================================

const releasesRepoUrl =
    document.getElementById("releasesRepoUrl");

const loadReleasesButton =
    document.getElementById("loadReleasesButton");

const releasesStatus =
    document.getElementById("releasesStatus");

const releasesRepositoryName =
    document.getElementById("releasesRepositoryName");

const releasesCount =
    document.getElementById("releasesCount");

const releasesList =
    document.getElementById("releasesList");


async function loadRepositoryReleases() {
    const repositoryUrl =
        releasesRepoUrl?.value.trim() || "";

    if (!repositoryUrl) {
        releasesStatus.textContent =
            "Please enter a GitHub repository URL.";

        releasesRepoUrl?.focus();
        return;
    }

    if (!isValidGitHubRepositoryUrl(repositoryUrl)) {
        releasesStatus.textContent =
            "Enter a valid GitHub repository URL.";

        releasesRepoUrl?.focus();
        return;
    }

    loadReleasesButton.disabled = true;
    loadReleasesButton.textContent = "Finding releases...";

    releasesList.replaceChildren();

    releasesStatus.textContent =
        "Loading published versions from GitHub...";

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/repository/releases?url=${encodeURIComponent(repositoryUrl)}`
        );

        releasesRepositoryName.textContent =
            data.repository;

        releasesCount.textContent =
            data.total;

        renderRepositoryReleases(
            data.releases || []
        );

        releasesStatus.textContent = data.total
            ? `Successfully found ${data.total} releases.`
            : "No releases have been published for this repository.";

    } catch (error) {
        console.error("Releases Explorer error:", error);

        releasesStatus.textContent =
            error.message ||
            "Unable to load releases from GitHub.";

        releasesRepositoryName.textContent =
            "Unable to load repository";

        releasesCount.textContent = "0";

    } finally {
        loadReleasesButton.disabled = false;
        loadReleasesButton.textContent =
            "🚀 Find Releases →";
    }
}


function renderRepositoryReleases(releases) {
    releasesList.replaceChildren();

    if (!releases.length) {
        const message = document.createElement("p");

        message.textContent =
            "This repository does not have any published releases yet.";

        releasesList.appendChild(message);
        return;
    }

    releases.forEach((release, index) => {
        const card = document.createElement("article");

        card.className = "release-card";

        const header = document.createElement("div");

        header.className = "release-card-header";

        const version = document.createElement("h3");

        version.textContent =
            release.name || release.tag_name;

        const tag = document.createElement("span");

        tag.className = "release-tag";
        tag.textContent = release.tag_name;

        header.append(version, tag);

        const date = document.createElement("p");

        date.className = "release-date";

        if (release.published_at) {
            const publishedDate =
                new Date(release.published_at);

            date.textContent =
                `Published on ${publishedDate.toLocaleDateString()}`;
        } else {
            date.textContent = "Publication date unavailable";
        }

        const description = document.createElement("p");

        description.className = "release-description";

        description.textContent =
            release.description.trim() ||
            "No release notes were provided.";

        const badges = document.createElement("div");

        badges.className = "release-badges";

        if (release.is_prerelease) {
            const badge = document.createElement("span");
            badge.textContent = "Pre-release";
            badge.className = "release-status-badge";
            badges.appendChild(badge);
        }

        if (release.is_draft) {
            const badge = document.createElement("span");
            badge.textContent = "Draft";
            badge.className = "release-status-badge";
            badges.appendChild(badge);
        }

        const actions = document.createElement("div");

        actions.className = "release-actions";

        const releaseLink = document.createElement("a");

        releaseLink.href = release.html_url;
        releaseLink.target = "_blank";
        releaseLink.rel = "noopener noreferrer";
        releaseLink.textContent = "View release →";

        actions.appendChild(releaseLink);

        if (release.assets && release.assets.length) {
            const assetsHeading = document.createElement("h4");

            assetsHeading.textContent =
                "Downloadable files";

            const assetsList = document.createElement("ul");

            assetsList.className = "release-assets";

            release.assets.forEach(asset => {
                const item = document.createElement("li");

                const assetLink = document.createElement("a");

                assetLink.href = asset.download_url;
                assetLink.target = "_blank";
                assetLink.rel = "noopener noreferrer";
                assetLink.textContent =
                    `${asset.name} (${Number(asset.download_count).toLocaleString()} downloads)`;

                item.appendChild(assetLink);
                assetsList.appendChild(item);
            });

            actions.append(assetsHeading, assetsList);
        }

        const releaseNumber = document.createElement("span");

        releaseNumber.className = "release-number";
        releaseNumber.textContent = `Release #${index + 1}`;

        card.append(
            releaseNumber,
            header,
            date,
            badges,
            description,
            actions
        );

        releasesList.appendChild(card);
    });
}


if (loadReleasesButton) {
    loadReleasesButton.addEventListener(
        "click",
        loadRepositoryReleases
    );
}

// ========================================
// END GITHUB RELEASES EXPLORER
// ========================================

// ============================================================
// GITHUB ISSUES EXPLORER
// ============================================================

const issuesRepoUrl = document.getElementById("issuesRepoUrl");
const loadIssuesButton = document.getElementById("loadIssuesButton");
const issuesStatus = document.getElementById("issuesStatus");
const issuesSummary = document.getElementById("issuesSummary");
const issuesRepositoryName = document.getElementById("issuesRepositoryName");
const issuesCount = document.getElementById("issuesCount");
const issuesResults = document.getElementById("issuesResults");
const issuesList = document.getElementById("issuesList");

let currentIssuesRepositoryUrl = "";
let currentIssueState = "all";

function escapeIssueHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function loadRepositoryIssues(state = "all") {
    const url = issuesRepoUrl.value.trim();

    if (!isValidGitHubRepositoryUrl(url)) {
        issuesStatus.textContent =
            "Please enter a valid GitHub repository URL.";
        return;
    }

    currentIssuesRepositoryUrl = url;
    currentIssueState = state;

    issuesStatus.textContent = "Loading repository issues...";
    issuesSummary.hidden = true;
    issuesResults.hidden = true;
    loadIssuesButton.disabled = true;

    try {
        const endpoint =
            `${API_BASE}/api/repository/issues` +
            `?url=${encodeURIComponent(url)}` +
            `&state=${encodeURIComponent(state)}`;

        const data = await fetchJSON(endpoint);

        if (!data.success) {
            throw new Error("Unable to load repository issues.");
        }

        issuesRepositoryName.textContent = data.repository;
        issuesCount.textContent = data.total;

        renderRepositoryIssues(data.issues);

        issuesSummary.hidden = false;
        issuesResults.hidden = false;

        issuesStatus.textContent =
            `Successfully loaded ${data.total} ${state} issues.`;

    } catch (error) {
        issuesStatus.textContent =
            error.message || "Unable to load issues. Please try again.";
    } finally {
        loadIssuesButton.disabled = false;
    }
}

function renderRepositoryIssues(issues) {
    if (!issues || issues.length === 0) {
        issuesList.innerHTML = `
            <div class="issues-empty">
                <h3>No issues found</h3>
                <p>There are no ${currentIssueState} issues to display.</p>
            </div>
        `;
        return;
    }

    issuesList.innerHTML = issues.map(issue => {
        const labels = (issue.labels || []).map(label => `
            <span class="issue-label">${escapeIssueHTML(label)}</span>
        `).join("");

        const assignees = (issue.assignees || []).map(assignee => `
            <span class="issue-assignee">${escapeIssueHTML(assignee)}</span>
        `).join("");

        const createdDate = issue.created_at
            ? new Date(issue.created_at).toLocaleDateString()
            : "Unknown date";

        return `
            <article class="issue-card">

                <div class="issue-card-header">
                    <div>
                        <span class="issue-number">
                            #${escapeIssueHTML(issue.number)}
                        </span>

                        <span class="issue-state ${issue.state === "open" ? "open" : "closed"}">
                            ${escapeIssueHTML(issue.state)}
                        </span>
                    </div>

                    <span class="issue-date">${escapeIssueHTML(createdDate)}</span>
                </div>

                <h3>${escapeIssueHTML(issue.title)}</h3>

                <p class="issue-description">
                    ${escapeIssueHTML(issue.description || "No description provided.")}
                </p>

                <div class="issue-labels">
                    ${labels || "<span>No labels</span>"}
                </div>

                <div class="issue-card-footer">
                    <span>By ${escapeIssueHTML(issue.author)}</span>
                    <span>${escapeIssueHTML(issue.comments)} comments</span>
                </div>

                <div class="issue-assignees">
                    ${assignees}
                </div>

                <a
                    href="${escapeIssueHTML(issue.html_url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="issue-view-link"
                >
                    View discussion on GitHub →
                </a>

            </article>
        `;
    }).join("");
}

if (loadIssuesButton) {
    loadIssuesButton.addEventListener("click", () => {
        loadRepositoryIssues("all");
    });
}

document.querySelectorAll("[data-issue-state]").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll("[data-issue-state]").forEach(filter => {
            filter.classList.remove("active");
        });

        button.classList.add("active");

        if (currentIssuesRepositoryUrl) {
            loadRepositoryIssues(button.dataset.issueState);
        }
    });
});

// ============================================================
// END GITHUB ISSUES EXPLORER
// ============================================================

// ============================================================
// GITHUB ACTIONS EXPLORER
// ============================================================

const actionsRepoUrl = document.getElementById("actionsRepoUrl");
const loadActionsButton = document.getElementById("loadActionsButton");
const actionsStatus = document.getElementById("actionsStatus");
const actionsOverview = document.getElementById("actionsOverview");

const actionsRepositoryName = document.getElementById("actionsRepositoryName");
const actionsWorkflowCount = document.getElementById("actionsWorkflowCount");
const actionsRunCount = document.getElementById("actionsRunCount");
const actionsSuccessCount = document.getElementById("actionsSuccessCount");
const actionsFailedCount = document.getElementById("actionsFailedCount");

const actionsWorkflowList = document.getElementById("actionsWorkflowList");
const actionsRunList = document.getElementById("actionsRunList");

let actionsWorkflowRuns = [];
let currentActionsFilter = "all";

function escapeActionsHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function loadRepositoryActions() {
    const url = actionsRepoUrl.value.trim();

    if (!isValidGitHubRepositoryUrl(url)) {
        actionsStatus.textContent =
            "Please enter a valid GitHub repository URL.";
        return;
    }

    actionsStatus.textContent = "Connecting to GitHub Actions...";
    actionsOverview.hidden = true;
    loadActionsButton.disabled = true;

    try {
        const endpoint =
            `${API_BASE}/api/repository/actions?url=${encodeURIComponent(url)}`;

        const data = await fetchJSON(endpoint);

        if (!data.success) {
            throw new Error("Unable to load GitHub Actions data.");
        }

        actionsWorkflowRuns = data.runs || [];
        currentActionsFilter = "all";

        document.querySelectorAll("[data-actions-filter]").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.actionsFilter === "all"
            );
        });

        const successfulRuns = actionsWorkflowRuns.filter(
            run => run.conclusion === "success"
        ).length;

        const failedRuns = actionsWorkflowRuns.filter(
            run => run.conclusion === "failure"
        ).length;

        actionsRepositoryName.textContent = data.repository;
        actionsWorkflowCount.textContent = data.total_workflows;
        actionsRunCount.textContent = data.total_runs;
        actionsSuccessCount.textContent = successfulRuns;
        actionsFailedCount.textContent = failedRuns;

        document.getElementById("actionsWorkflowBadge").textContent =
            `${data.total_workflows} Workflows`;

        document.getElementById("actionsRunsBadge").textContent =
            `${actionsWorkflowRuns.length} Recent Runs`;

        renderActionsWorkflows(data.workflows || []);
        renderActionsRuns();

        actionsOverview.hidden = false;

        actionsStatus.textContent =
            "GitHub Actions data loaded successfully.";

    } catch (error) {
        actionsStatus.textContent =
            error.message || "Unable to load workflows. Please try again.";
    } finally {
        loadActionsButton.disabled = false;
    }
}

function renderActionsWorkflows(workflows) {
    if (!workflows.length) {
        actionsWorkflowList.innerHTML = `
            <div class="actions-empty">
                <h4>No workflows found</h4>
                <p>This repository has no visible GitHub Actions workflows.</p>
            </div>
        `;
        return;
    }

    actionsWorkflowList.innerHTML = workflows.map(workflow => `
        <article class="actions-workflow-card">
            <div class="actions-workflow-icon">⚙️</div>

            <div class="actions-workflow-info">
                <h4>${escapeActionsHTML(workflow.name)}</h4>
                <p>${escapeActionsHTML(workflow.path)}</p>
                <span class="workflow-state">
                    ${escapeActionsHTML(workflow.state)}
                </span>
            </div>

            <a
                href="${escapeActionsHTML(workflow.html_url)}"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View workflow on GitHub"
            >↗</a>
        </article>
    `).join("");
}

function renderActionsRuns() {
    let filteredRuns = actionsWorkflowRuns;

    if (currentActionsFilter === "success") {
        filteredRuns = actionsWorkflowRuns.filter(
            run => run.conclusion === "success"
        );
    } else if (currentActionsFilter === "failure") {
        filteredRuns = actionsWorkflowRuns.filter(
            run => run.conclusion === "failure"
        );
    } else if (currentActionsFilter === "running") {
        filteredRuns = actionsWorkflowRuns.filter(
            run => run.status === "in_progress" || run.status === "queued"
        );
    }

    if (!filteredRuns.length) {
        actionsRunList.innerHTML = `
            <div class="actions-empty">
                <h4>No matching runs</h4>
                <p>There are no executions in this category.</p>
            </div>
        `;
        return;
    }

    actionsRunList.innerHTML = filteredRuns.map(run => {
        let status = run.conclusion || run.status || "unknown";

        if (run.status === "in_progress") {
            status = "running";
        } else if (run.status === "queued") {
            status = "queued";
        }

        const statusClass = status.toLowerCase().replace(/[^a-z0-9_-]/g, "-");

        const date = run.created_at
            ? new Date(run.created_at).toLocaleString()
            : "Unknown date";

        return `
            <article class="actions-run-card">

                <div class="actions-run-top">
                    <span class="actions-run-status ${statusClass}">
                        ${escapeActionsHTML(status.replace(/_/g, " "))}
                    </span>

                    <span class="actions-run-number">
                        #${escapeActionsHTML(run.run_number)}
                    </span>
                </div>

                <h4>${escapeActionsHTML(run.display_title || run.name)}</h4>

                <div class="actions-run-meta">
                    <span>🌿 ${escapeActionsHTML(run.branch || "Unknown branch")}</span>
                    <span>📅 ${escapeActionsHTML(date)}</span>
                </div>

                <div class="actions-run-footer">
                    <span>${escapeActionsHTML(run.event || "Unknown event")}</span>

                    <a
                        href="${escapeActionsHTML(run.html_url)}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View run →
                    </a>
                </div>

            </article>
        `;
    }).join("");
}

if (loadActionsButton) {
    loadActionsButton.addEventListener("click", loadRepositoryActions);
}

document.querySelectorAll("[data-actions-filter]").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll("[data-actions-filter]").forEach(filter => {
            filter.classList.remove("active");
        });

        button.classList.add("active");
        currentActionsFilter = button.dataset.actionsFilter;

        renderActionsRuns();
    });
});

// ============================================================
// END GITHUB ACTIONS EXPLORER
// ============================================================

// ========================================
// PULL REQUEST REVIEW DASHBOARD
// ========================================


const pullRequestButton =
    document.getElementById("pullRequestAnalysis");

const continuePRButton =
    document.getElementById("continuePR");

const prSection =
    document.getElementById("prSection");

const prRepoUrl =
    document.getElementById("prRepoUrl");

const prNumberInput =
    document.getElementById("prNumber");

const prReviewStatus =
    document.getElementById("prReviewStatus");

const prResults =
    document.getElementById("prResults");

const prFindingsList =
    document.getElementById("prFindingsList");

// Validate GitHub repository URL
function isValidGitHubRepositoryUrl(value) {
    try {
        const parsed = new URL(value);

        if (
            parsed.protocol !== "https:" ||
            parsed.hostname.toLowerCase() !== "github.com"
        ) {
            return false;
        }

        const parts = parsed.pathname
            .split("/")
            .filter(Boolean);

        return (
            parts.length === 2 &&
            Boolean(parts[0]) &&
            Boolean(parts[1].replace(/\.git$/i, ""))
        );

    } catch {
        return false;
    }
}

// Prepare PR dashboard
function preparePullRequestDashboard() {
    if (!prSection) return;

    if (treeExplorer) treeExplorer.hidden = true;
    if (fileViewer) fileViewer.hidden = true;
    if (architectureResults) architectureResults.hidden = true;
    if (aiAnalysisResults) aiAnalysisResults.hidden = true;
    if (qualitySection) qualitySection.hidden = true;

    const analyticsSection =
        document.getElementById("analyticsSection");

    if (analyticsSection) {
        analyticsSection.hidden = true;
    }

    prSection.hidden = false;

    if (currentRepository && prRepoUrl) {
        prRepoUrl.value = currentRepository.url || "";
    }

    if (prResults) {
        prResults.hidden = true;
    }

    setText(
        prReviewStatus,
        "Enter a GitHub repository URL and pull request number to begin."
    );

    prSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Open PR dashboard
if (pullRequestButton) {
    pullRequestButton.addEventListener("click", () => {
        preparePullRequestDashboard();

        if (currentRepository) {
            setText(
                status,
                "Ready to review pull requests for " +
                currentRepository.full_name
            );
        } else {
            setText(
                status,
                "Enter any public GitHub repository URL to review its pull requests."
            );
        }
    });
}

// Animate PR score
function animatePRScore(score) {
    const scoreElement =
        document.getElementById("prQualityScore");

    const scoreRing =
        document.getElementById("prScoreRing");

    const safeScore = Math.max(
        0,
        Math.min(100, Number(score) || 0)
    );

    if (scoreRing) {
        scoreRing.style.background =
            `conic-gradient(#818cf8 ${safeScore * 3.6}deg, #334155 0deg)`;
    }

    if (!scoreElement) return;

    const duration = 900;
    const startTime = performance.now();

    function updateScore(currentTime) {
        const progress = Math.min(
            (currentTime - startTime) / duration,
            1
        );

        const easedProgress =
            1 - Math.pow(1 - progress, 3);

        const currentScore = Math.round(
            safeScore * easedProgress
        );

        scoreElement.textContent = currentScore;

        if (progress < 1) {
            requestAnimationFrame(updateScore);
        }
    }

    scoreElement.textContent = "0";
    requestAnimationFrame(updateScore);
}

// Render PR findings
function renderPRFindings(findings) {
    if (!prFindingsList) return;

    prFindingsList.replaceChildren();

    if (!Array.isArray(findings) || findings.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "pr-empty-state";

        const heading = document.createElement("h3");
        heading.textContent = "No issues found";

        const description = document.createElement("p");
        description.textContent =
            "Gemini did not identify any reportable issues in the inspected pull request changes.";

        emptyState.append(heading, description);
        prFindingsList.appendChild(emptyState);

        return;
    }

    findings.forEach((finding, index) => {
        const card = document.createElement("details");
        card.className = "pr-finding";

        const severityValue = String(
            finding.severity || "suggestion"
        ).toLowerCase();

        const allowedSeverities = [
            "critical",
            "warning",
            "suggestion"
        ];

        const severity = allowedSeverities.includes(severityValue)
            ? severityValue
            : "suggestion";

        const header = document.createElement("summary");
        header.className = "pr-finding-header";

        const titleArea = document.createElement("div");

        const severityBadge = document.createElement("span");
        severityBadge.className = "pr-severity " + severity;
        severityBadge.textContent = severity.toUpperCase();

        const title = document.createElement("strong");
        title.textContent =
            finding.title || `Finding ${index + 1}`;

        titleArea.append(severityBadge, title);

        const category = document.createElement("span");
        category.className = "pr-finding-category";
        category.textContent =
            String(finding.category || "code_quality")
                .replace(/_/g, " ");

        header.append(titleArea, category);

        const details = document.createElement("div");
        details.className = "pr-finding-details";

        const file = document.createElement("p");
        file.textContent =
            "File: " + (finding.file || "Not specified");

        if (
            finding.line !== null &&
            finding.line !== undefined &&
            finding.line !== ""
        ) {
            file.textContent += " | Line: " + finding.line;
        }

        const explanation = document.createElement("p");
        explanation.textContent =
            finding.explanation ||
            finding.description ||
            "No explanation provided.";

        details.append(file, explanation);

        if (finding.evidence) {
            const evidence = document.createElement("p");
            evidence.textContent = "Evidence: " + finding.evidence;
            details.appendChild(evidence);
        }

        if (finding.recommendation) {
            const recommendation = document.createElement("p");
            recommendation.textContent =
                "Recommendation: " + finding.recommendation;

            details.appendChild(recommendation);
        }

        card.append(header, details);
        prFindingsList.appendChild(card);
    });
}

// Display PR review results
function renderPRResults(data) {
    if (!prResults) return;

    const counts = data.counts || {};
    const score = Number(data.quality_score ?? 0);

    setText(
        document.getElementById("prRepositoryName"),
        data.repository || "GitHub repository"
    );

    setText(
        document.getElementById("prScoreLabel"),
        data.score_label || "Review completed"
    );

    setText(
        document.getElementById("prCriticalCount"),
        counts.critical ?? 0
    );

    setText(
        document.getElementById("prWarningCount"),
        counts.warning ?? 0
    );

    setText(
        document.getElementById("prSuggestionCount"),
        counts.suggestion ?? 0
    );

    setText(
        document.getElementById("prReviewSummary"),
        data.review_summary || "No review summary was provided."
    );

    setText(
        document.getElementById("prFilesReviewed"),
        data.files_reviewed ?? 0
    );

    setText(
        document.getElementById("prFilesReceived"),
        data.files_received ?? 0
    );

    setText(
        document.getElementById("prFilesSkipped"),
        data.files_without_patch ?? 0
    );

    const findings = Array.isArray(data.findings)
        ? data.findings
        : [];

    setText(
        document.getElementById("prTotalFindings"),
        `${data.total_findings ?? findings.length} findings`
    );

    renderPRFindings(findings);

    prResults.hidden = false;

    animatePRScore(score);

    prResults.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Run actual AI Pull Request Review
async function runPullRequestReview() {
    if (!continuePRButton) return;

    const repositoryUrl = prRepoUrl?.value.trim() || "";
    const pullRequestNumber = prNumberInput?.value.trim() || "";

    if (!repositoryUrl) {
        setText(
            prReviewStatus,
            "Please enter a GitHub repository URL."
        );

        prRepoUrl?.focus();
        return;
    }

    if (!isValidGitHubRepositoryUrl(repositoryUrl)) {
        setText(
            prReviewStatus,
            "Invalid GitHub URL. Enter a URL like https://github.com/owner/repository."
        );

        prRepoUrl?.focus();
        return;
    }

    if (!/^[1-9]\d*$/.test(pullRequestNumber)) {
        setText(
            prReviewStatus,
            "Please enter a valid positive pull request number."
        );

        prNumberInput?.focus();
        return;
    }

    continuePRButton.disabled = true;
    continuePRButton.textContent = "✦ Reviewing Pull Request...";

    if (prResults) {
        prResults.hidden = true;
    }

    setText(
        prReviewStatus,
        `Gemini is inspecting pull request #${pullRequestNumber}. Please wait...`
    );

    try {
        const endpoint =
            `${API_BASE}/api/repository/pull-request/review` +
            `?url=${encodeURIComponent(repositoryUrl)}` +
            `&pr_number=${encodeURIComponent(pullRequestNumber)}`;

        const response = await fetch(endpoint, {
    method: "POST",
    headers: {
        Accept: "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("coderubric_access_token") || ""}`
    }
});

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error("The server returned an invalid response.");
        }

        if (!response.ok) {
            const detail = data.detail || data.message;

            throw new Error(
                Array.isArray(detail)
                    ? detail.map(item => item.msg || JSON.stringify(item)).join(", ")
                    : detail || `Request failed (${response.status}).`
            );
        }

        if (data.success === false) {
            throw new Error(
                data.message ||
                "The pull request review could not be completed."
            );
        }

        renderPRResults(data);

        setText(
            prReviewStatus,
            `Pull request #${pullRequestNumber} reviewed successfully!`
        );

        setText(
            status,
            `AI review completed for pull request #${pullRequestNumber}.`
        );

        console.log("Pull request review completed:", data);

    } catch (error) {
        setText(
            prReviewStatus,
            "Pull request review failed: " + error.message
        );

        console.error("Pull request review error:", error);

    } finally {
        continuePRButton.disabled = false;
        continuePRButton.textContent = "✦ Review Pull Request";
    }
}

// Attach PR review button
if (continuePRButton) {
    continuePRButton.addEventListener(
        "click",
        runPullRequestReview
    );
} else {
    console.error("HTML element #continuePR was not found.");
}

// ========================================
// SIDEBAR NAVIGATION
// ========================================

const appShell = document.querySelector(".app-shell");
const sidebarToggle = document.getElementById("sidebarToggle");

const navigationTargets = {
    dashboard: "#dashboardSection",
    repositories: "#repositoryConnect",
    analytics: "#analyticsSection",
    explorer: "#treeExplorer",
    architecture: "#architectureResults",
    "ai-review": "#qualitySection",
    "pull-requests": "#prSection",
    "review-history": "#reviewHistorySection",
    commits: "#commitSection",
    branches: "#branchSection",
    contributors: "#contributorsSection",
    releases: "#releasesSection",
    issues: "#issuesSection",
    actions: "#actionsSection"
};

const navigationTitles = {
    dashboard: "Overview",
    repositories: "Repositories",
    analytics: "Analytics",
    explorer: "Code Explorer",
    architecture: "Architecture",
    "ai-review": "AI Code Review",
    "pull-requests": "Pull Requests",
    "review-history": "Review History",
    commits: "Commit History",
    branches: "Branches",
    contributors: "Contributors",
    releases: "Releases",
    issues: "Issues",
    actions: "GitHub Actions"
};

function closeMobileSidebar() {
    if (appShell && window.innerWidth <= 768) {
        appShell.classList.remove("mobile-sidebar-open");
    }
}

function navigateToPage(page, clickedItem) {
    const targetSelector = navigationTargets[page];

    document.querySelectorAll(".sidebar .nav-item").forEach(item => {
        const isActive = item.dataset.page === page;
        item.classList.toggle("active", isActive);
        if (isActive) {
            item.setAttribute("aria-current", "page");
        } else {
            item.removeAttribute("aria-current");
        }
    });

    const title = document.querySelector(".topbar-title span");
    if (title && navigationTitles[page]) {
        title.textContent = navigationTitles[page];
    }

    if (page === "history" || page === "settings") {
        setText(
            status,
            page === "history"
                ? "Analysis History is not available yet."
                : "Settings are not available yet."
        );
        closeMobileSidebar();
        return;
    }

    if (page === "review-history") {
        closeMobileSidebar();
        loadReviewHistory();
        return;
    }

    if (page === "pull-requests") {
        if (panel) panel.hidden = false;
        preparePullRequestDashboard();
        closeMobileSidebar();
        return;
    }

    if (page === "dashboard" || page === "repositories") {
        const target = document.querySelector(targetSelector);
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        closeMobileSidebar();
        return;
    }

    if (!currentRepository) {
        setText(
            status,
            "Connect a public GitHub repository first to open this workspace."
        );
        const connectSection = document.getElementById("repositoryConnect");
        if (connectSection) {
            connectSection.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        closeMobileSidebar();
        return;
    }

    if (panel) panel.hidden = false;

    const target = document.querySelector(targetSelector);
    if (!target) {
        console.error(`Navigation target not found for "${page}": ${targetSelector}`);
        setText(status, "This workspace could not be opened. Please refresh the page.");
        closeMobileSidebar();
        return;
    }

    // Sections start hidden until the repository is connected or a feature is opened.
    target.hidden = false;

    if (page === "analytics") {
        loadReviewAnalytics();
    }

    target.scrollIntoView({ behavior: "smooth", block: "start" });
    closeMobileSidebar();
}

if (sidebarToggle && appShell) {
    sidebarToggle.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
            appShell.classList.toggle("mobile-sidebar-open");
        } else {
            appShell.classList.toggle("sidebar-collapsed");
        }
    });
}

document.querySelectorAll(".sidebar .nav-item").forEach(item => {
    item.addEventListener("click", () => {
        navigateToPage(item.dataset.page, item);
    });
});

// ========================================

// REVIEW HISTORY
// ========================================

async function loadReviewHistory() {
    const section = document.getElementById("reviewHistorySection");
    const historyStatus = document.getElementById("historyStatus");
    const historyRows = document.getElementById("historyRows");
    const historyDetail = document.getElementById("historyDetail");

    const totalElement = document.getElementById("historyTotal");
    const averageElement = document.getElementById("historyAverage");
    const criticalElement = document.getElementById("historyCritical");
    const warningsElement = document.getElementById("historyWarnings");

    if (!section || !historyStatus || !historyRows) {
        console.error("Review History HTML elements are missing.");
        return;
    }

    section.hidden = false;

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    if (historyDetail) {
        historyDetail.hidden = true;
        historyDetail.replaceChildren();
    }

    historyStatus.textContent = "Loading review history...";
    historyRows.replaceChildren();

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/reviews/history`
        );

        const reviews = Array.isArray(data.reviews)
            ? data.reviews
            : [];

        setText(totalElement, reviews.length);

        const average = reviews.length
            ? Math.round(
                reviews.reduce(
                    (sum, review) =>
                        sum + (Number(review.quality_score) || 0),
                    0
                ) / reviews.length
            )
            : 0;

        setText(
            averageElement,
            reviews.length ? `${average}/100` : "—"
        );

        setText(
            criticalElement,
            reviews.reduce(
                (sum, review) =>
                    sum + (Number(review.counts?.critical) || 0),
                0
            )
        );

        setText(
            warningsElement,
            reviews.reduce(
                (sum, review) =>
                    sum + (Number(review.counts?.warning) || 0),
                0
            )
        );

        if (!reviews.length) {
            historyStatus.textContent = "No saved reviews yet.";
            return;
        }

        historyStatus.textContent =
            `${reviews.length} saved review(s) found.`;

        reviews.forEach(review => {
            const card = document.createElement("article");
            card.className = "analytics-card history-row";

            const heading = document.createElement("h3");
            heading.textContent = review.repository || "Unknown repository";

            const details = document.createElement("p");
            details.textContent =
                `PR #${review.pr_number} | Score: ${review.quality_score}/100 | ` +
                `${review.files_reviewed} files reviewed`;

            const date = document.createElement("p");

            const reviewedDate = new Date(review.reviewed_at);

            date.textContent = Number.isNaN(reviewedDate.getTime())
                ? "Date unavailable"
                : reviewedDate.toLocaleString();

            // View Details
            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.textContent = "View Details";

            viewButton.addEventListener("click", () => {
                loadReviewDetails(review.id);
            });

            // Export PDF
            const pdfButton = document.createElement("button");
            pdfButton.type = "button";
            pdfButton.textContent = "Export PDF";

            pdfButton.addEventListener("click", async () => {
                pdfButton.disabled = true;
                pdfButton.textContent = "Generating PDF...";

                let downloadUrl = null;

                try {
                    const response = await fetch(
    `${API_BASE}/api/reviews/history/${encodeURIComponent(review.id)}/pdf`,
    {
        headers: {
            Authorization: `Bearer ${sessionStorage.getItem("coderubric_access_token") || ""}`
        }
    }
);

                    if (!response.ok) {
                        let message = "Could not generate PDF.";

                        try {
                            const errorData = await response.json();
                            message = errorData.detail || message;
                        } catch {
                            // Keep default error message.
                        }

                        throw new Error(message);
                    }

                    const blob = await response.blob();
                    downloadUrl = URL.createObjectURL(blob);

                    const link = document.createElement("a");
                    link.href = downloadUrl;
                    link.download =
                        `CodeRubric_PR_${review.id}_Review.pdf`;

                    document.body.appendChild(link);
                    link.click();
                    link.remove();

                } catch (error) {
                    alert(`PDF export failed: ${error.message}`);

                } finally {
                    if (downloadUrl) {
                        URL.revokeObjectURL(downloadUrl);
                    }

                    pdfButton.disabled = false;
                    pdfButton.textContent = "Export PDF";
                }
            });

            // Delete Review
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {
                if (!confirm("Delete this saved review?")) {
                    return;
                }

                deleteButton.disabled = true;
                deleteButton.textContent = "Deleting...";

                try {
                    await fetchJSON(
                        `${API_BASE}/api/reviews/history/${encodeURIComponent(review.id)}`,
                        { method: "DELETE" }
                    );

                    await loadReviewHistory();

                } catch (error) {
                    historyStatus.textContent = error.message;
                    deleteButton.disabled = false;
                    deleteButton.textContent = "Delete";
                }
            });

            card.append(
                heading,
                details,
                date,
                viewButton,
                pdfButton,
                deleteButton
            );

            historyRows.appendChild(card);
        });

    } catch (error) {
        historyStatus.textContent =
            `Could not load review history: ${error.message}`;
    }
}

// ========================================
// REVIEW HISTORY DETAILS
// ========================================

async function loadReviewDetails(reviewId) {
    const historyDetail =
        document.getElementById("historyDetail");

    const historyStatus =
        document.getElementById("historyStatus");

    if (!historyDetail) {
        console.error("Review detail container was not found.");
        return;
    }

    historyDetail.hidden = false;
    historyDetail.replaceChildren();

    historyDetail.textContent = "Loading review details...";

    try {
        const review = await fetchJSON(
            `${API_BASE}/api/reviews/history/${encodeURIComponent(reviewId)}`
        );

        historyDetail.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent =
            `${review.repository} — PR #${review.pr_number}`;

        const score = document.createElement("p");
        score.textContent =
            `Quality Score: ${review.quality_score}/100 (${review.score_label || "Review completed"})`;

        const summary = document.createElement("p");
        summary.textContent =
            review.review_summary || "No review summary available.";

        const findings = Array.isArray(review.findings)
            ? review.findings
            : [];

        const findingsHeading = document.createElement("h4");
        findingsHeading.textContent =
            `Findings (${findings.length})`;

        historyDetail.append(
            heading,
            score,
            summary,
            findingsHeading
        );

        if (!findings.length) {
            const empty = document.createElement("p");
            empty.textContent =
                "No issues or suggestions were found.";

            historyDetail.appendChild(empty);

        } else {
            findings.forEach(finding => {
                const item = document.createElement("div");
                item.className = "finding-item";

                const title = document.createElement("h4");
                title.textContent =
                    finding.title || finding.category || "Finding";

                const description = document.createElement("p");
                description.textContent =
                    finding.description ||
                    finding.explanation ||
                    "";

                const severity = document.createElement("p");
                severity.textContent =
                    `Severity: ${finding.severity || "Unknown"}`;

                item.append(title, description, severity);
                historyDetail.appendChild(item);
            });
        }

        historyDetail.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        setText(historyStatus, "Review details loaded.");

    } catch (error) {
        historyDetail.replaceChildren();

        historyDetail.textContent =
            `Could not load review details: ${error.message}`;
    }
}

// ========================================
// INITIALIZATION
// ========================================

console.log("CodeRubric JavaScript loaded successfully.");

if (!runCodeReviewBtn) {
    console.error(
        "Code review button missing. Check HTML id='runCodeReviewBtn'."
    );
}

if (!button) {
    console.error(
        "Repository connection button missing. Check HTML id='analyzeBtn'."
    );
}

// ========================================
// CODERUBRIC - REAL LOGIN & REGISTRATION
// ========================================

const demoLoginForm = document.getElementById("demoLoginForm");
const demoLoginScreen = document.getElementById("demoLoginScreen");
const demoLoginMessage = document.getElementById("demoLoginMessage");

const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const authSwitchText = document.getElementById("authSwitchText");
const authSwitchButton = document.getElementById("authSwitchButton");
const registerNameGroup = document.getElementById("registerNameGroup");
const demoLoginButton = document.getElementById("demoLoginButton");

let isRegisterMode = false;

if (authSwitchButton) {
    authSwitchButton.addEventListener("click", function () {
        isRegisterMode = !isRegisterMode;

        registerNameGroup.hidden = !isRegisterMode;

        document.getElementById("registerName").required = isRegisterMode;

        authTitle.textContent = isRegisterMode
            ? "Create Your Account"
            : "Welcome Back";

        authSubtitle.textContent = isRegisterMode
            ? "Register to access CodeRubric."
            : "Sign in to access your dashboard.";

        authSwitchText.textContent = isRegisterMode
            ? "Already have an account?"
            : "Don't have an account?";

        authSwitchButton.textContent = isRegisterMode
            ? "Sign In"
            : "Create Account";

        demoLoginButton.textContent = isRegisterMode
            ? "Create Account"
            : "Sign In";

        demoLoginMessage.textContent = "";
        demoLoginForm.reset();
    });
}

if (demoLoginForm) {
    demoLoginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("demoEmail").value.trim();
        const password = document.getElementById("demoPassword").value;

        const payload = {
            email,
            password
        };

        if (isRegisterMode) {
            payload.full_name = document.getElementById("registerName").value.trim();

            if (payload.full_name.length < 2) {
                demoLoginMessage.textContent = "Please enter your full name.";
                return;
            }
        }

        const endpoint = isRegisterMode
            ? "/api/auth/register"
            : "/api/auth/login";

        demoLoginButton.disabled = true;
        demoLoginButton.textContent = "Please wait...";
        demoLoginMessage.textContent = "";

        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.detail || "Authentication failed.");
            }

            sessionStorage.setItem(
                "coderubric_access_token",
                result.access_token
            );

            demoLoginMessage.textContent = "";

            demoLoginScreen.hidden = true;
            appShell.hidden = false;

        } catch (error) {
            demoLoginMessage.textContent =
                error.message || "Unable to connect to the server.";
        } finally {
            demoLoginButton.disabled = false;
            demoLoginButton.textContent = isRegisterMode
                ? "Create Account"
                : "Sign In";
        }
    });
}

// ========================================
// CODERUBRIC - LOGOUT
// ========================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", function () {
        sessionStorage.removeItem("coderubric_access_token");

        demoLoginForm.reset();
        demoLoginMessage.textContent = "";

        isRegisterMode = false;
        registerNameGroup.hidden = true;

        authTitle.textContent = "Welcome Back";
        authSubtitle.textContent = "Sign in to access your dashboard.";
        authSwitchText.textContent = "Don't have an account?";
        authSwitchButton.textContent = "Create Account";
        demoLoginButton.textContent = "Sign In";

        demoLoginScreen.hidden = false;
        appShell.hidden = true;
    });
}