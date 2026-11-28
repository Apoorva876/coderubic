from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import httpx
from urllib.parse import urlsplit, quote

app = FastAPI(
    title="CodeRubric API",
    description="AI-powered GitHub Repository Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to CodeRubric",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {
        "application": "CodeRubric",
        "backend": "Python FastAPI",
        "status": "healthy"
    }


def validate_github_url(url: str):
    try:
        parsed = urlsplit(url.strip())

        if parsed.scheme != "https":
            raise ValueError()

        if parsed.hostname not in ["github.com", "www.github.com"]:
            raise ValueError()

        parts = [p for p in parsed.path.strip("/").split("/") if p]

        if len(parts) != 2:
            raise ValueError()

        owner, repo = parts
        repo = repo.removesuffix(".git")

        if not owner or not repo:
            raise ValueError()

        return owner, repo

    except (ValueError, AttributeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid GitHub URL. Enter a URL like https://github.com/owner/repository"
        )


@app.get("/api/repository")
async def get_repository(url: str = Query(...)):
    owner, repo = validate_github_url(url)

    api_url = f"https://api.github.com/repos/{owner}/{repo}"

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeRubric-Repository-Analyzer"
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.get(api_url, headers=headers)

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Repository not found or not publicly accessible."
            )

        if response.status_code == 403:
            raise HTTPException(
                status_code=429,
                detail="GitHub API rate limit reached. Please try again later."
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail="Unable to retrieve repository information from GitHub."
            )

        data = response.json()

        return {
            "success": True,
            "repository": {
                "name": data["name"],
                "full_name": data["full_name"],
                "owner": data["owner"]["login"],
                "description": data["description"],
                "url": data["html_url"],
                "default_branch": data["default_branch"],
                "language": data["language"],
                "stars": data["stargazers_count"],
                "forks": data["forks_count"],
                "open_issues": data["open_issues_count"],
                "updated_at": data["updated_at"],
                "private": data["private"]
            }
        }

    except HTTPException:
        raise

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to GitHub. Check your internet connection."
        )

@app.get("/api/repository/tree")
async def get_repository_tree(url: str = Query(...)):
    owner, repo = validate_github_url(url)

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeRubric-Repository-Analyzer"
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:

            # Get repository information
            repo_response = await client.get(
                f"https://api.github.com/repos/{owner}/{repo}",
                headers=headers
            )

            if repo_response.status_code == 404:
                raise HTTPException(404, "Repository not found.")

            if repo_response.status_code == 403:
                raise HTTPException(429, "GitHub API rate limit reached.")

            if repo_response.status_code != 200:
                raise HTTPException(502, "Could not retrieve repository.")

            repo_data = repo_response.json()
            branch = repo_data["default_branch"]

            # Fetch complete recursive file tree
            encoded_branch = quote(branch, safe="")

            tree_response = await client.get(
                f"https://api.github.com/repos/{owner}/{repo}/git/trees/{encoded_branch}?recursive=1",
                headers=headers
            )

            if tree_response.status_code == 403:
                raise HTTPException(429, "GitHub API rate limit reached.")

            if tree_response.status_code != 200:
                raise HTTPException(502, "Could not retrieve repository tree.")

            tree_data = tree_response.json()

            entries = tree_data.get("tree", [])

            files = [
                {
                    "path": item["path"],
                    "type": item["type"],
                    "size": item.get("size", 0)
                }
                for item in entries
                if item["type"] in ["blob", "tree"]
            ]

            return {
                "success": True,
                "repository": repo_data["full_name"],
                "default_branch": branch,
                "total_files": sum(
                    1 for item in files if item["type"] == "blob"
                ),
                "total_folders": sum(
                    1 for item in files if item["type"] == "tree"
                ),
                "truncated": tree_data.get("truncated", False),
                "structure": files
            }

    except HTTPException:
        raise

    except httpx.RequestError:
        raise HTTPException(
            503,
            "Unable to connect to GitHub."
        )
