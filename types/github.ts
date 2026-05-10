export interface GitHubData {
  pullRequests: GitHubPullRequest[]
  workflowRuns: WorkflowRun[]
  commits: Commit[]
}

export interface GitHubPullRequest {
  number: number
  title: string
  repository: string
  status: "open" | "closed" | "merged"
  reviewState: "approved" | "changes_requested" | "pending" | "none"
  webUrl: string
}

export interface WorkflowRun {
  id: number
  workflowName: string
  prTitle: string | null
  conclusion: "success" | "failure" | "cancelled" | "skipped"
  webUrl: string
}

export interface Commit {
  sha: string
  message: string
  repository: string
  authoredAt: string
  webUrl: string
}
