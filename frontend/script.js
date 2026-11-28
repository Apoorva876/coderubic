
const button = document.getElementById("analyzeBtn");
const input = document.getElementById("repoUrl");
const status = document.getElementById("status");

const panel = document.getElementById("repositoryPanel");

let currentRepository = null;

// Fetch repository information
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

        panel.hidden = false;

        status.textContent = "Repository connected successfully!";

    } catch (error) {

        status.textContent = error.message;

    } finally {

        button.disabled = false;

    }

});

// Repository analysis selection
document.getElementById("repositoryAnalysis")
    .addEventListener("click", () => {

        if (!currentRepository) return;

        document.getElementById("prSection").hidden = true;

        status.textContent =
            "Repository analysis selected: " +
            currentRepository.full_name +
            ". Full repository analysis is our next development stage.";

    });

// Pull request analysis selection
document.getElementById("pullRequestAnalysis")
    .addEventListener("click", () => {

        if (!currentRepository) return;

        document.getElementById("prSection").hidden = false;

        status.textContent =
            "Enter the pull request number for " +
            currentRepository.full_name;

    });

// Pull request number selection
document.getElementById("continuePR")
    .addEventListener("click", () => {

        const number = document.getElementById("prNumber").value;

        if (!number || Number(number) < 1) {
            status.textContent = "Enter a valid pull request number.";
            return;
        }

        status.textContent =
            "Pull request #" + number +
            " selected for " + currentRepository.full_name +
            ". PR analysis will be implemented next.";

    });

const repositoryButton =
    document.getElementById("repositoryAnalysis");

const treeExplorer =
    document.getElementById("treeExplorer");

const treeContainer =
    document.getElementById("treeContainer");

const treeStatus =
    document.getElementById("treeStatus");

repositoryButton.addEventListener("click", async () => {

    if (!currentRepository) {
        status.textContent = "Connect a repository first.";
        return;
    }

    repositoryButton.disabled = true;
    treeExplorer.hidden = false;

    treeStatus.textContent = "Fetching repository structure...";
    treeContainer.replaceChildren();

    try {

        const response = await fetch(
            `http://127.0.0.1:8000/api/repository/tree?url=${
                encodeURIComponent(currentRepository.url)
            }`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to fetch repository structure.");
        }

        document.getElementById("totalFiles").textContent =
            data.total_files;

        document.getElementById("totalFolders").textContent =
            data.total_folders;

        // Build a nested folder structure
        const root = {};

        data.structure.forEach(item => {

            const parts = item.path.split("/");
            let current = root;

            parts.forEach((part, index) => {

                if (!current[part]) {
                    current[part] = {
                        children: {},
                        isFile: false
                    };
                }

                if (
                    index === parts.length - 1 &&
                    item.type === "blob"
                ) {
                    current[part].isFile = true;
                }

                current = current[part].children;

            });

        });

        // Safely render folders and files
        function renderTree(nodes, container) {

            Object.keys(nodes)
                .sort((a, b) => {

                    const aFolder = Object.keys(nodes[a].children).length > 0;
                    const bFolder = Object.keys(nodes[b].children).length > 0;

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

                        const details = document.createElement("details");
                        details.className = "tree-folder";

                        const summary = document.createElement("summary");
                        summary.textContent = "📁 " + name;

                        const childContainer =
                            document.createElement("div");

                        childContainer.className = "tree-children";

                        details.appendChild(summary);
                        details.appendChild(childContainer);

                        renderTree(node.children, childContainer);

                        container.appendChild(details);

                    } else {

                        const file = document.createElement("div");

                        file.className = "tree-file";
                        file.textContent = "📄 " + name;

                        container.appendChild(file);

                    }

                });

        }

        renderTree(root, treeContainer);

        treeStatus.textContent =
            data.truncated
                ? "Warning: GitHub returned a truncated repository tree."
                : "Repository structure loaded successfully!";

        treeExplorer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        treeStatus.textContent = error.message;

    } finally {

        repositoryButton.disabled = false;

    }

});
