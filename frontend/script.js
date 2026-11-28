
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
