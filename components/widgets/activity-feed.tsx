"use client"

import type { ComponentType, CSSProperties } from "react"

import {
  EnvelopeSimple,
  GitCommit,
  GitPullRequest,
  Lightning,
} from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Reveal, RevealItem } from "@/components/motion/reveal"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { AdoData } from "@/types/ado"
import type { DataResult } from "@/types/dashboard"
import type { GitHubData } from "@/types/github"
import type { Email } from "@/types/workiq"

import {
  clampText,
  formatDateTime,
  formatRelativeTime,
} from "./dashboard-utils"
import { EmptyActivity } from "./empty-states"

interface ActivityFeedProps {
  ado: DataResult<AdoData>
  github: DataResult<GitHubData>
  focusEmails: Email[]
  commsEmails: Email[]
  fetchedAt: string | null
}

type ActivityItem = {
  id: string
  title: string
  subtitle: string
  timestamp: string | null
  kind: "email" | "commit" | "pull-request"
  url: string
  snapshot?: boolean
  icon: ComponentType<{ size?: number; className?: string }>
  tone: string
  badge: string
}

export function ActivityFeed({
  ado,
  github,
  focusEmails,
  commsEmails,
  fetchedAt,
}: ActivityFeedProps) {
  const emailItems: ActivityItem[] = [...focusEmails, ...commsEmails]
    .sort(
      (left, right) =>
        new Date(right.receivedAt).getTime() - new Date(left.receivedAt).getTime()
    )
    .slice(0, 5)
    .map((email) => ({
      id: `email-${email.id}`,
      title: clampText(email.subject, 88),
      subtitle: email.senderName,
      timestamp: email.receivedAt,
      kind: "email",
      url: email.webUrl,
      icon: EnvelopeSimple,
      tone: email.isImportant ? "var(--chart-5)" : "var(--chart-4)",
      badge: email.isImportant ? "Priority email" : "Email",
    }))

  const commitItems: ActivityItem[] =
    github.status === "ok"
      ? github.data.commits.slice(0, 5).map((commit) => ({
          id: `commit-${commit.sha}`,
          title: clampText(commit.message, 88),
          subtitle: commit.repository,
          timestamp: commit.authoredAt,
          kind: "commit",
          url: commit.webUrl,
          icon: GitCommit,
          tone: "var(--chart-2)",
          badge: commit.sha,
        }))
      : []

  const githubPrItems: ActivityItem[] =
    github.status === "ok"
      ? github.data.pullRequests.slice(0, 4).map((pullRequest) => ({
          id: `gh-pr-${pullRequest.number}`,
          title: clampText(pullRequest.title, 88),
          subtitle: pullRequest.repository,
          timestamp: github.fetchedAt ?? fetchedAt,
          kind: "pull-request",
          url: pullRequest.webUrl,
          snapshot: true,
          icon: GitPullRequest,
          tone: "var(--chart-3)",
          badge: `GitHub #${pullRequest.number}`,
        }))
      : []

  const adoPrItems: ActivityItem[] =
    ado.status === "ok"
      ? [...ado.data.reviewPullRequests, ...ado.data.createdPullRequests]
          .slice(0, 4)
          .map((pullRequest) => ({
            id: `ado-pr-${pullRequest.id}`,
            title: clampText(pullRequest.title, 88),
            subtitle: pullRequest.repositoryName,
            timestamp: ado.fetchedAt ?? fetchedAt,
            kind: "pull-request",
            url: pullRequest.webUrl,
            snapshot: true,
            icon: Lightning,
            tone: pullRequest.status === "active" ? "var(--chart-3)" : "var(--chart-1)",
            badge: `ADO #${pullRequest.id}`,
          }))
      : []

  const items = [...emailItems, ...commitItems, ...githubPrItems, ...adoPrItems]
    .sort(
      (left, right) =>
        new Date(right.timestamp ?? 0).getTime() - new Date(left.timestamp ?? 0).getTime()
    )
    .slice(0, 8)

  const unavailableSources = [
    ado.status === "error" ? "ADO" : null,
    github.status === "error" ? "GitHub" : null,
  ].filter(Boolean) as string[]

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardDescription className="text-[11px] uppercase tracking-[0.24em]">
              Recent activity feed
            </CardDescription>
            <CardTitle className="mt-1">Latest signal stream</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Commits, PR snapshots, and priority email flowing into one timeline.
            </p>
          </div>
          {unavailableSources.length > 0 ? (
            <Badge variant="destructive" className="font-mono text-[10px]">
              {unavailableSources.join(" + ")} unavailable
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="flex h-[320px] items-center justify-center rounded-none border border-dashed border-border/70 text-sm text-muted-foreground">
            <EmptyActivity />
          </div>
        ) : (
          <Reveal as="ul" className="space-y-4" amount={0.05}>
            {items.map((item, index) => {
              const Icon = item.icon

              return (
                <RevealItem
                  as="li"
                  key={item.id}
                  className="activity-row relative pl-10"
                  style={{ "--tone": item.tone } as CSSProperties}
                >
                  {index < items.length - 1 ? (
                    <span className="activity-rail absolute left-[15px] top-8 h-[calc(100%+0.75rem)] w-px bg-border/70" />
                  ) : null}
                  <span
                    className="activity-node absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-none border bg-background"
                    style={{ borderColor: item.tone, color: item.tone }}
                  >
                    <Icon size={16} />
                  </span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-none border border-transparent px-1 py-0.5 transition-colors hover:border-border/70 hover:bg-background/60"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">{item.title}</p>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {item.badge}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{item.subtitle}</p>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      {item.snapshot ? `Snapshot · ${formatDateTime(item.timestamp)}` : `${formatRelativeTime(item.timestamp)} · ${formatDateTime(item.timestamp)}`}
                    </p>
                  </a>
                </RevealItem>
              )
            })}
          </Reveal>
        )}
      </CardContent>
    </Card>
  )
}
