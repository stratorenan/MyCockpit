export interface AdoData {
  workItems: WorkItem[]
  reviewPullRequests: AdoPullRequest[]
  createdPullRequests: AdoPullRequest[]
  pipelineRuns: PipelineRun[]
}

export interface WorkItem {
  id: number
  title: string
  description?: string
  fullDescription?: string
  state: string
  type: string
  iterationPath: string
  dueDate: string | null
  assignedTo: string
  webUrl: string
  parentId?: number | null
}

export interface AdoPullRequest {
  id: number
  title: string
  author: string
  repositoryName: string
  status: "active" | "completed" | "abandoned"
  webUrl: string
}

export interface PipelineRun {
  id: number
  pipelineName: string
  status: "succeeded" | "failed" | "running" | "canceled"
  duration: string
  triggeredBy: string
  webUrl: string
}
