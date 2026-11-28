
const button = document.getElementById("analyzeBtn");
const input = document.getElementById("repoUrl");
const status = document.getElementById("status");

const panel = document.getElementById("repositoryPanel");

let currentRepository = null;

// Repository Explorer elements
const repositoryButton = document.getElementById("repositoryAnalysis");
const treeExplorer = document.getElementById("treeExplorer");
const treeContainer = document.getElementById("treeContainer");
const treeStatus = document.getElementById("treeStatus");

// File Viewer elements
const fileViewer = document.getElementById("fileViewer");
const selectedFileName = document.getElementById("selectedFileName");
const selectedFilePath = document.getElementById("selectedFilePath");
const fileSize = document.getElementById("fileSize");
const fileContent = document.getElementById("fileContent");
// Architecture Analysis elements
const architectureResults = document.getElementById("architectureResults");
const architectureStatus = document.getElementById("architectureStatus");
// Gemini AI Analysis elements
const aiAnalysisResults = document.getElementById("aiAnalysisResults");
const aiAnalysisStatus = document.getElementById("aiAnalysisStatus");
const aiAnalysisContent = document.getElementById("aiAnalysisContent");
const aiAnalysisFiles = document.getElementById("aiAnalysisFiles");
// Render technology lists safely
function renderArchitectureList(elementId, items) {
    const container = document.getElementById(elementId);
    container.replaceChildren();

    if (!items || items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "architecture-empty";
        empty.textContent = "Not detected";
        container.appendChild(empty);
        return;
    }

    items.forEach(item => {
        const tag = document.createElement("span");
        tag.className = "architecture-item";
        tag.textContent = item;
        container.appendChild(tag);
    });
}

// Render detected API routes
function renderApiRoutes(routes) {
    const container = document.getElementById("apiRoutes");
    container.replaceChildren();

    if (!routes || routes.length === 0) {
        const empty = document.createElement("p");
        empty.className = "architecture-empty";
        empty.textContent = "No API routes detected";
        container.appendChild(empty);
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
    container.replaceChildren();

    if (!components || components.length === 0) {
        container.textContent = "No backend components detected.";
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
    container.replaceChildren();

    if (!files || files.length === 0) {
        container.textContent = "No database connection files detected.";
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
    container.replaceChildren();

    if (!relationships || relationships.length === 0) {
        container.textContent = "No component relationships detected.";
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

// Generate repository architecture diagram
function renderArchitectureDiagram(architecture) {
    const container = document.getElementById("architectureDiagram");
    container.replaceChildren();

    const frontend = architecture.frontend || [];
    const backend = architecture.backend || [];
    const databases = architecture.databases || [];

    const layers = [
        {
            title: "Frontend Layer",
            items: frontend.length ? frontend : ["Not detected"],
            color: "#2563eb"
        },
        {
            title: "Backend Layer",
            items: backend.length ? backend : ["Not detected"],
            color: "#7c3aed"
        },
        {
            title: "Database Layer",
            items: databases.length ? databases : ["Not detected"],
            color: "#059669"
        }
    ];

    const svgNS = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 700 460");
    svg.setAttribute("role", "img");
    svg.setAttribute(
        "aria-label",
        "Repository architecture showing frontend, backend and database layers"
    );

    const positions = [20, 170, 320];

    // Draw connections first so they appear behind the nodes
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
        heading.textContent = layer.title;
        svg.appendChild(heading);

        const items = layer.items.slice(0, 3);
        const itemText = document.createElementNS(svgNS, "text");

        itemText.setAttribute("x", "350");
        itemText.setAttribute("y", String(y + 55));
        itemText.setAttribute("class", "architecture-node-text");
        itemText.setAttribute("font-size", "12");

        items.forEach((item, itemIndex) => {
            const tspan = document.createElementNS(svgNS, "tspan");
            tspan.setAttribute("x", "350");
            tspan.setAttribute("dy", itemIndex === 0 ? "0" : "20");
            tspan.textContent = item;
            itemText.appendChild(tspan);
        });

        svg.appendChild(itemText);
    });

    container.appendChild(svg);
}

// Load architecture analysis from backend
async function loadArchitecture() {
    architectureResults.hidden = false;
    architectureStatus.textContent = "Analyzing repository architecture...";

    try {
        const response = await fetch(
            `http://127.0.0.1:8000/api/repository/architecture?url=${encodeURIComponent(currentRepository.url)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Architecture analysis failed.");
        }

        const architecture = data.architecture;

        renderArchitectureList("frontendTech", architecture.frontend);
        renderArchitectureList("backendTech", architecture.backend);
        renderArchitectureList("databaseTech", architecture.databases);
        renderArchitectureList("frameworkTech", architecture.frameworks);
        renderArchitectureList("languageTech", architecture.languages);
        renderArchitectureList("entryPoints", architecture.entry_points);
        renderApiRoutes(architecture.api_routes);
        renderArchitectureDiagram(architecture);

        architectureStatus.textContent =
            data.summary || "Architecture analysis completed successfully.";

    } catch (error) {
        architectureStatus.textContent =
            "Architecture analysis failed: " + error.message;
    }
}
// Load Gemini AI repository analysis
// Organize Gemini's Markdown report into readable sections
function renderAIAnalysis(report) {

    aiAnalysisContent.replaceChildren();

    const lines = report.split("\n");

    let currentList = null;

    lines.forEach(line => {

        const trimmed = line.trim();

        if (!trimmed) {
            currentList = null;
            return;
        }

        // Detect section headings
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

        // Detect bullet points
        if (/^[-*•]\s+/.test(trimmed)) {

            if (!currentList || currentList.tagName !== "UL") {
                currentList = document.createElement("ul");
                currentList.className = "ai-report-list";
                aiAnalysisContent.appendChild(currentList);
            }

            const item = document.createElement("li");
            item.textContent = trimmed.replace(/^[-*•]\s+/, "");

            currentList.appendChild(item);
            return;
        }

        // Normal paragraph
        currentList = null;

        const paragraph = document.createElement("p");
        paragraph.className = "ai-report-paragraph";
        paragraph.textContent = trimmed;

        aiAnalysisContent.appendChild(paragraph);

    });
}
async function loadAIAnalysis() {

    aiAnalysisResults.hidden = false;

    aiAnalysisStatus.textContent =
        "Gemini is analyzing the actual repository source code. Please wait...";

    aiAnalysisContent.textContent = "";
    aiAnalysisFiles.textContent = "";

    try {

        const response = await fetch(
            `http://127.0.0.1:8000/api/repository/ai-analysis?url=${encodeURIComponent(currentRepository.url)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Gemini AI analysis failed."
            );
        }

        if (!data.ai_analysis) {
            throw new Error("Gemini returned an empty analysis.");
        }

        // Display AI-generated report safely
        renderAIAnalysis(data.ai_analysis);

        const inspectedCount =
            data.inspected_file_count ??
            (Array.isArray(data.inspected_files)
                ? data.inspected_files.length
                : 0);

        aiAnalysisStatus.textContent =
            "AI repository analysis completed successfully!";

        aiAnalysisFiles.textContent =
            "Source files inspected: " + inspectedCount;

    } catch (error) {

        aiAnalysisStatus.textContent =
            "AI analysis failed: " + error.message;

        aiAnalysisContent.textContent =
            "Please check the backend server and Gemini API configuration.";

    }
}
// Connect GitHub repository
button.addEventListener("click", async () => {
    const url = input.value.trim();

    if (!url) {
        status.textContent = "Please enter a GitHub repository URL.";
        return;
    }

    button.disabled = true;
    panel.hidden = true;
    status.textContent = "Connecting to GitHub...";

    try {
        const response = await fetch(
            `http://127.0.0.1:8000/api/repository?url=${encodeURIComponent(url)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Repository not found.");
        }

        currentRepository = data.repository;

        document.getElementById("repoName").textContent =
            currentRepository.full_name;

        document.getElementById("repoDescription").textContent =
            currentRepository.description || "No description available.";

        document.getElementById("repoOwner").textContent =
            currentRepository.owner;

        document.getElementById("repoLanguage").textContent =
            currentRepository.language || "Unknown";

        document.getElementById("repoBranch").textContent =
            currentRepository.default_branch;

        document.getElementById("repoStars").textContent =
            currentRepository.stars;

        const repoLink = document.getElementById("repoLink");
        repoLink.href = currentRepository.url;

        // Reset previous repository explorer
        treeExplorer.hidden = true;
        treeContainer.replaceChildren();
        treeStatus.textContent = "";

        fileViewer.hidden = true;
        architectureResults.hidden = true;
        aiAnalysisResults.hidden = true;
        aiAnalysisContent.textContent = "";
        aiAnalysisStatus.textContent = "";
        aiAnalysisFiles.textContent = "";
        fileContent.textContent = "Click a file to view its source code.";

        panel.hidden = false;
        status.textContent = "Repository connected successfully!";

    } catch (error) {
        currentRepository = null;
        status.textContent = error.message;

    } finally {
        button.disabled = false;
    }
});

// Repository analysis selection
repositoryButton.addEventListener("click", async () => {
    if (!currentRepository) {
        status.textContent = "Connect a repository first.";
        return;
    }

    document.getElementById("prSection").hidden = true;

    repositoryButton.disabled = true;
    treeExplorer.hidden = false;
    treeStatus.textContent = "Fetching repository structure...";
    treeContainer.replaceChildren();

    fileViewer.hidden = true;

    status.textContent =
        "Loading repository: " + currentRepository.full_name;

    try {
        const response = await fetch(
            `http://127.0.0.1:8000/api/repository/tree?url=${encodeURIComponent(currentRepository.url)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to fetch repository structure."
            );
        }

        document.getElementById("totalFiles").textContent =
            data.total_files;

        document.getElementById("totalFolders").textContent =
            data.total_folders;

        // Build nested folder structure
        const root = {};

        data.structure.forEach(item => {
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

        // Render folders and files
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

                        details.appendChild(summary);
                        details.appendChild(childContainer);

                        renderTree(node.children, childContainer);

                        container.appendChild(details);

                    } else if (node.isFile) {
                        const file = document.createElement("button");

                        file.type = "button";
                        file.className = "tree-file";
                        file.textContent = "📄 " + name;

                        // Store complete repository file path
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
            "Repository explorer ready: " + currentRepository.full_name;

        treeExplorer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        treeStatus.textContent = error.message;
        status.textContent = "Repository analysis could not load.";

    } finally {
        repositoryButton.disabled = false;
    }
});

// File click handler - fetch and display actual source code
treeContainer.addEventListener("click", async (event) => {
    const fileButton = event.target.closest(".tree-file");

    if (!fileButton || !currentRepository) {
        return;
    }

    const path = fileButton.dataset.path;

    if (!path) {
        return;
    }

    fileViewer.hidden = false;

    selectedFileName.textContent = path.split("/").pop();
    selectedFilePath.textContent = path;
    fileSize.textContent = "";

    fileContent.textContent = "Loading file content...";

    // Prevent repeated clicks while loading
    treeContainer.querySelectorAll(".tree-file").forEach(file => {
        file.disabled = true;
    });

    try {
        const response = await fetch(
            `http://127.0.0.1:8000/api/repository/file?url=${encodeURIComponent(currentRepository.url)}&path=${encodeURIComponent(path)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to load file."
            );
        }

        fileContent.textContent = data.content;

        fileSize.textContent =
            `${data.size.toLocaleString()} bytes`;

        status.textContent = "File loaded: " + path;

        fileViewer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        fileContent.textContent = "Error: " + error.message;
        status.textContent = error.message;

    } finally {
        treeContainer.querySelectorAll(".tree-file").forEach(file => {
            file.disabled = false;
        });
    }
});

// Pull request analysis selection
document.getElementById("pullRequestAnalysis")
    .addEventListener("click", () => {
        if (!currentRepository) {
            return;
        }

        treeExplorer.hidden = true;
        fileViewer.hidden = true;

        document.getElementById("prSection").hidden = false;

        status.textContent =
            "Enter the pull request number for " +
            currentRepository.full_name;
    });

// Pull request number selection
document.getElementById("continuePR")
    .addEventListener("click", () => {
        if (!currentRepository) {
            status.textContent = "Connect a repository first.";
            return;
        }

        const number =
            document.getElementById("prNumber").value.trim();

        if (!/^[1-9]\d*$/.test(number)) {
            status.textContent = "Enter a valid pull request number.";
            return;
        }

        status.textContent =
            "Pull request #" + number +
            " selected for " + currentRepository.full_name +
            ". PR analysis will be implemented next.";
    });

// ========================================
//
 // ========================================
 // CODERUBRIC SIDEBAR NAVIGATION
 // ========================================

const appShell = document.querySelector(".app-shell");
const sidebarToggle = document.getElementById("sidebarToggle");

const navigationTargets = {
    dashboard: ".hero",
    repositories: ".repository-connect",
    explorer: "#treeExplorer",
    architecture: "#architectureResults",
    "ai-review": "#aiAnalysisResults",
    "pull-requests": "#prSection"
};

// Sidebar toggle
if (sidebarToggle && appShell) {
    sidebarToggle.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
            appShell.classList.toggle("mobile-sidebar-open");
        } else {
            appShell.classList.toggle("sidebar-collapsed");
        }
    });
}

// Navigation click events
document.querySelectorAll(".sidebar-nav .nav-item").forEach(item => {

    item.addEventListener("click", () => {

        const page = item.dataset.page;
        const targetSelector = navigationTargets[page];

        // Update active menu
        document.querySelectorAll(".sidebar-nav .nav-item")
            .forEach(nav => nav.classList.remove("active"));

        item.classList.add("active");

        // History and Settings are future features
        if (!targetSelector) {
            status.textContent =
                page === "history"
                    ? "Analysis History is coming soon."
                    : "Settings is coming soon.";

            return;
        }

        const target = document.querySelector(targetSelector);

        // Check whether the selected section is available
        if (!target || target.hidden || panel.hidden && page !== "dashboard" && page !== "repositories") {
            status.textContent =
                "Please connect a repository and run the required analysis first.";

            return;
        }

        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        // Close mobile sidebar
        if (window.innerWidth <= 768) {
            appShell.classList.remove("mobile-sidebar-open");
        }

    });

});
