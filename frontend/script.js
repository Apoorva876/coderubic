
"use strict";

// ========================================
// CODERUBRIC - MAIN JAVASCRIPT
// ========================================

const API_BASE = "http://127.0.0.1:8000";

// Repository elements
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

async function fetchJSON(url) {
    const response = await fetch(url);

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(
            data.detail || data.message || `Request failed (${response.status}).`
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

    setText(qualityReviewStatus, "Ready to analyze your repository.");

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

    const layers = [
        {
            title: "Frontend Layer",
            items: architecture.frontend || [],
            color: "#2563eb"
        },
        {
            title: "Backend Layer",
            items: architecture.backend || [],
            color: "#7c3aed"
        },
        {
            title: "Database Layer",
            items: architecture.databases || [],
            color: "#059669"
        }
    ];

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");

    svg.setAttribute("viewBox", "0 0 700 460");
    svg.setAttribute("role", "img");
    svg.setAttribute(
        "aria-label",
        "Repository architecture diagram"
    );

    const positions = [20, 170, 320];

    for (let i = 0; i < 2; i++) {
        const line = document.createElementNS(svgNS, "line");

        line.setAttribute("x1", "350");
        line.setAttribute("y1", String(positions[i] + 105));
        line.setAttribute("x2", "350");
        line.setAttribute("y2", String(positions[i + 1]));
        line.setAttribute("class", "architecture-connection");

        svg.appendChild(line);
    }

    layers.forEach((layer, index) => {
        const y = positions[index];

        const rect = document.createElementNS(svgNS, "rect");
        rect.setAttribute("x", "100");
        rect.setAttribute("y", String(y));
        rect.setAttribute("width", "500");
        rect.setAttribute("height", "105");
        rect.setAttribute("rx", "10");
        rect.setAttribute("fill", "#1e293b");
        rect.setAttribute("stroke", layer.color);
        rect.setAttribute("stroke-width", "2");

        svg.appendChild(rect);

        const heading = document.createElementNS(svgNS, "text");
        heading.setAttribute("x", "350");
        heading.setAttribute("y", String(y + 25));
        heading.setAttribute("class", "architecture-node-text");
        heading.setAttribute("font-weight", "bold");
        heading.setAttribute("text-anchor", "middle");
        heading.textContent = layer.title;

        svg.appendChild(heading);

        const itemText = document.createElementNS(svgNS, "text");
        itemText.setAttribute("x", "350");
        itemText.setAttribute("y", String(y + 55));
        itemText.setAttribute("class", "architecture-node-text");
        itemText.setAttribute("font-size", "12");
        itemText.setAttribute("text-anchor", "middle");

        const items = layer.items.length
            ? layer.items.slice(0, 3)
            : ["Not detected"];

        items.forEach((item, itemIndex) => {
            const tspan = document.createElementNS(svgNS, "tspan");

            tspan.setAttribute("x", "350");
            tspan.setAttribute("dy", itemIndex === 0 ? "0" : "20");
            tspan.textContent = String(item);

            itemText.appendChild(tspan);
        });

        svg.appendChild(itemText);
    });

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
                labels: labels.length
                    ? labels
                    : ["No languages detected"],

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
            value.textContent = item.values?.length
                ? item.values.join(", ")
                : "Not detected";

            row.append(label, value);
            technologyContainer.appendChild(row);
        });
    }
}

// ========================================
// LOAD REPOSITORY ARCHITECTURE
// ========================================

async function loadArchitecture() {
    if (!currentRepository) return;

    architectureResults.hidden = false;
    architectureStatus.textContent =
        "Analyzing repository architecture...";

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

        architectureStatus.textContent =
            `Architecture analysis completed. ${data.summary?.total_files ?? 0} files found and ${data.summary?.files_inspected ?? 0} files inspected.`;

    } catch (error) {
        architectureStatus.textContent =
            "Architecture analysis failed: " + error.message;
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
    if (!currentRepository) return;

    aiAnalysisResults.hidden = false;

    aiAnalysisStatus.textContent =
        "Gemini is analyzing actual repository source code. Please wait...";

    aiAnalysisContent.replaceChildren();
    setText(aiAnalysisFiles, "");

    try {
        const data = await fetchJSON(
            `${API_BASE}/api/repository/ai-analysis?url=${encodeURIComponent(currentRepository.url)}`
        );

        if (!data.ai_analysis) {
            throw new Error("Gemini returned an empty analysis.");
        }

        renderAIAnalysis(data.ai_analysis);

        const inspectedCount =
            data.inspected_file_count ??
            (Array.isArray(data.inspected_files)
                ? data.inspected_files.length
                : 0);

        aiAnalysisStatus.textContent =
            "AI repository analysis completed successfully!";

        setText(
            aiAnalysisFiles,
            "Source files inspected: " + inspectedCount
        );

    } catch (error) {
        aiAnalysisStatus.textContent =
            "AI analysis failed: " + error.message;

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
        severity.className =
            "finding-meta finding-" + safeLevel;
        severity.textContent = safeLevel.toUpperCase();

        const title = document.createElement("h4");
        title.textContent =
            finding.title || "Code review finding";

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

    qualitySection.hidden = false;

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
        const url = input.value.trim();

        if (!url) {
            status.textContent =
                "Please enter a GitHub repository URL.";
            return;
        }

        button.disabled = true;
        panel.hidden = true;
        status.textContent = "Connecting to GitHub...";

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
            repoLink.href = currentRepository.url;

            // Reset previous results
            treeExplorer.hidden = true;
            treeContainer.replaceChildren();
            setText(treeStatus, "");

            fileViewer.hidden = true;
            architectureResults.hidden = true;
            aiAnalysisResults.hidden = true;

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

            qualitySection.hidden = false;
            resetQualityReview();

            panel.hidden = false;

            status.textContent =
                "Repository connected successfully!";

        } catch (error) {
            currentRepository = null;
            status.textContent = error.message;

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
            status.textContent = "Connect a repository first.";
            return;
        }

        document.getElementById("prSection").hidden = true;

        repositoryButton.disabled = true;
        treeExplorer.hidden = false;
        treeStatus.textContent =
            "Fetching repository structure...";

        treeContainer.replaceChildren();
        fileViewer.hidden = true;

        status.textContent =
            "Loading repository: " + currentRepository.full_name;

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

            renderTree(root, treeContainer);

            await loadArchitecture();
            await loadAIAnalysis();

            treeStatus.textContent = data.truncated
                ? "Warning: GitHub returned a truncated repository tree."
                : "Repository structure loaded successfully!";

            status.textContent =
                "Repository explorer ready: " +
                currentRepository.full_name;

            treeExplorer.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {
            treeStatus.textContent = error.message;
            status.textContent =
                "Repository analysis could not load.";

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

        fileViewer.hidden = false;

        selectedFileName.textContent = path.split("/").pop();
        selectedFilePath.textContent = path;
        fileSize.textContent = "";

        fileContent.textContent = "Loading file content...";

        treeContainer.querySelectorAll(".tree-file").forEach(file => {
            file.disabled = true;
        });

        try {
            const data = await fetchJSON(
                `${API_BASE}/api/repository/file?url=${encodeURIComponent(currentRepository.url)}&path=${encodeURIComponent(path)}`
            );

            fileContent.textContent = data.content;

            fileSize.textContent =
                `${Number(data.size || 0).toLocaleString()} bytes`;

            status.textContent = "File loaded: " + path;

            fileViewer.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {
            fileContent.textContent =
                "Error: " + error.message;

            status.textContent = error.message;

        } finally {
            treeContainer.querySelectorAll(".tree-file").forEach(file => {
                file.disabled = false;
            });
        }
    });
}

// ========================================
// PULL REQUEST SELECTION
// ========================================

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


// Validate that the entered URL points to a GitHub repository.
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


// Hide other analysis panels when opening PR review.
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


// Open the PR dashboard from the existing Pull Requests button.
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


// Animate the PR quality score and circular progress indicator.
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


// Render findings safely using DOM elements and textContent.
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
        severityBadge.className =
            "pr-severity " + severity;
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
            evidence.textContent =
                "Evidence: " + finding.evidence;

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


// Display the completed PR review response.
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


// Run the actual AI Pull Request Review.
async function runPullRequestReview() {
    if (!continuePRButton) return;

    const repositoryUrl =
        prRepoUrl?.value.trim() || "";

    const pullRequestNumber =
        prNumberInput?.value.trim() || "";

    // Validate repository URL.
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

    // Validate pull request number.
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
                Accept: "application/json"
            }
        });

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error(
                "The server returned an invalid response."
            );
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
                data.message || "The pull request review could not be completed."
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


// Attach the PR review button.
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
    dashboard: ".hero",
    repositories: ".repository-connect",
    explorer: "#treeExplorer",
    architecture: "#architectureResults",
    "ai-review": "#qualitySection",
    "pull-requests": "#prSection",
    "review-history": "#reviewHistorySection"
};

if (sidebarToggle && appShell) {
    sidebarToggle.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
            appShell.classList.toggle("mobile-sidebar-open");
        } else {
            appShell.classList.toggle("sidebar-collapsed");
        }
    });
}

document.querySelectorAll(".sidebar-nav .nav-item").forEach(item => {
    item.addEventListener("click", () => {
        const page = item.dataset.page;
        if (page === "review-history") {
    document.querySelectorAll(".sidebar-nav .nav-item")
        .forEach(nav => nav.classList.remove("active"));

    item.classList.add("active");

    document.querySelectorAll(".navigation-content section").forEach(section => {
        if (section.id === "reviewHistorySection") {
            section.hidden = false;
        }
    });

    if (window.innerWidth <= 768) {
        appShell.classList.remove("mobile-sidebar-open");
    }

    loadReviewHistory();
    return;
}
        const targetSelector = navigationTargets[page];

        document.querySelectorAll(".sidebar-nav .nav-item")
            .forEach(nav => nav.classList.remove("active"));

        item.classList.add("active");
        // Open Pull Request dashboard directly from the sidebar.
if (page === "pull-requests") {
    preparePullRequestDashboard();

    if (window.innerWidth <= 768) {
        appShell.classList.remove("mobile-sidebar-open");
    }

    return;
}

        if (!targetSelector) {
            status.textContent =
                page === "history"
                    ? "Analysis History is coming soon."
                    : "Settings is coming soon.";
            return;
        }

        const target = document.querySelector(targetSelector);

        if (
            !target ||
            target.hidden ||
            (panel.hidden &&
                page !== "dashboard" &&
                page !== "repositories")
        ) {
            status.textContent =
                "Please connect a repository and run the required analysis first.";
            return;
        }

        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        if (window.innerWidth <= 768) {
            appShell.classList.remove("mobile-sidebar-open");
        }
    });
});

// ========================================
// INITIALIZATION
// ========================================

console.log("CodeRubric JavaScript loaded successfully.");

if (!runCodeReviewBtn) {
    console.error(
        "Code review button missing. Check HTML id='runCodeReviewBtn'."
    );
}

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

    section.hidden = false;
    section.scrollIntoView({ behavior: "smooth", block: "start" });

    if (historyDetail) {
        historyDetail.hidden = true;
        historyDetail.replaceChildren();
    }

    historyStatus.textContent = "Loading review history...";
    historyRows.replaceChildren();

    try {
        const data = await fetchJSON(`${API_BASE}/api/reviews/history`);
        const reviews = data.reviews || [];

        totalElement.textContent = reviews.length;

        const average = reviews.length
            ? Math.round(
                reviews.reduce((sum, review) => sum + review.quality_score, 0)
                / reviews.length
            )
            : 0;

        averageElement.textContent = reviews.length ? `${average}/100` : "—";

        criticalElement.textContent = reviews.reduce(
            (sum, review) => sum + (review.counts?.critical || 0), 0
        );

        warningsElement.textContent = reviews.reduce(
            (sum, review) => sum + (review.counts?.warning || 0), 0
        );

        if (!reviews.length) {
            historyStatus.textContent = "No saved reviews yet.";
            return;
        }

        historyStatus.textContent = `${reviews.length} saved review(s) found.`;

        reviews.forEach(review => {
            const card = document.createElement("article");
            card.className = "analytics-card";

            const heading = document.createElement("h3");
            heading.textContent = review.repository;

            const details = document.createElement("p");
            details.textContent =
                `PR #${review.pr_number} | Score: ${review.quality_score}/100 | ` +
                `${review.files_reviewed} files reviewed`;

            const date = document.createElement("p");
            date.textContent = new Date(review.reviewed_at).toLocaleString();

            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.textContent = "View Details";
            viewButton.addEventListener("click", () => {
                loadReviewDetails(review.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", async () => {
                if (!confirm("Delete this saved review?")) return;

                try {
                    await fetchJSON(
                        `${API_BASE}/api/reviews/history/${review.id}`,
                        { method: "DELETE" }
                    );
                    await loadReviewHistory();
                } catch (error) {
                    historyStatus.textContent = error.message;
                }
            });

            card.append(heading, details, date, viewButton, deleteButton);
            historyRows.appendChild(card);
        });

    } catch (error) {
        historyStatus.textContent = `Could not load review history: ${error.message}`;
    }
}

async function loadReviewDetails(reviewId) {
    const historyDetail = document.getElementById("historyDetail");
    const historyStatus = document.getElementById("historyStatus");

    historyDetail.hidden = false;
    historyDetail.replaceChildren();
    historyDetail.textContent = "Loading review details...";

    try {
        const review = await fetchJSON(
            `${API_BASE}/api/reviews/history/${reviewId}`
        );

        historyDetail.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent =
            `${review.repository} — PR #${review.pr_number}`;

        const score = document.createElement("p");
        score.textContent =
            `Quality Score: ${review.quality_score}/100 (${review.score_label})`;

        const summary = document.createElement("p");
        summary.textContent = review.review_summary;

        const findingsHeading = document.createElement("h4");
        findingsHeading.textContent =
            `Findings (${review.findings?.length || 0})`;

        historyDetail.append(heading, score, summary, findingsHeading);

        if (!review.findings?.length) {
            const empty = document.createElement("p");
            empty.textContent = "No issues or suggestions were found.";
            historyDetail.appendChild(empty);
        } else {
            review.findings.forEach(finding => {
                const item = document.createElement("div");
                item.className = "finding-item";

                const title = document.createElement("h4");
                title.textContent = finding.title || finding.category || "Finding";

                const description = document.createElement("p");
                description.textContent = finding.description || "";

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

        historyStatus.textContent = "Review details loaded.";

    } catch (error) {
        historyDetail.textContent =
            `Could not load review details: ${error.message}`;
    }
}
