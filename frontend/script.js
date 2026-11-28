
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
