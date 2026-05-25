import { execSync } from "child_process"
import { readdirSync, statSync } from "fs"
import { join, basename, dirname } from "path"
import { readGitHubData } from "@/lib/data"
import { GitHubContent } from "@/components/github/github-content"
import type { LocalCommit } from "@/components/github/github-content"

const GITHUB_DIR = join(dirname(process.cwd()), "")

function getRepoDirs(): string[] {
  const parentDir = dirname(process.cwd())
  try {
    return readdirSync(parentDir)
      .map((name) => join(parentDir, name))
      .filter((p) => {
        try {
          return (
            statSync(p).isDirectory() &&
            !p.endsWith(".worktrees") &&
            statSync(join(p, ".git")).isDirectory()
          )
        } catch {
          return false
        }
      })
  } catch {
    return [process.cwd()]
  }
}

function getLocalCommits(): LocalCommit[] {
  const repos = getRepoDirs()
  const allCommits: LocalCommit[] = []

  for (const repoDir of repos) {
    try {
      const repoName = basename(repoDir)
      const raw = execSync(
        `git --no-pager log --all --format='%H|%s|%aI|%D' -5`,
        { cwd: repoDir, encoding: "utf-8", timeout: 5000 }
      )
      const commits = raw
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const parts = line.split("|")
          const sha = parts[0]
          const message = parts[1]
          const authoredAt = parts[2]
          const refs = parts[3] ?? ""
          const branch =
            refs
              .split(",")
              .map((r) => r.trim())
              .find((r) => r.startsWith("HEAD -> ") || (!r.startsWith("tag:") && r.length > 0))
              ?.replace("HEAD -> ", "")
              ?.replace(/^origin\//, "") ?? null
          return { sha, message, authoredAt, branch, repository: repoName }
        })
      allCommits.push(...commits)
    } catch {
      // skip repos that fail
    }
  }

  return allCommits
    .sort((a, b) => new Date(b.authoredAt).getTime() - new Date(a.authoredAt).getTime())
    .slice(0, 5)
}

export default async function GitHubPage() {
  const github = await readGitHubData()
  const fetchedAt = github.status === "ok" ? github.fetchedAt : null
  const localCommits = getLocalCommits()

  return (
    <GitHubContent
      github={github}
      fetchedAt={fetchedAt}
      localCommits={localCommits}
    />
  )
}

export const dynamic = "force-dynamic"
