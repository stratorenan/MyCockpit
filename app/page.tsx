import { readWorkIQData, readAdoData, readGitHubData, readHelloData } from "@/lib/data"
import { DashboardContent } from "@/components/dashboard-content"
import type { Email } from "@/types/workiq"

function selectTodaysFocusEmails(emails: Email[]): Email[] {
  return [...emails]
    .sort((a, b) => {
      if (a.isImportant !== b.isImportant) return a.isImportant ? -1 : 1
      return new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
    })
    .slice(0, 5)
}

export default async function Page() {
  const [workiq, ado, github, hello] = await Promise.all([
    readWorkIQData(),
    readAdoData(),
    readGitHubData(),
    readHelloData(),
  ])

  const latestFetchedAt = [
    workiq.status === "ok" ? workiq.fetchedAt : null,
    ado.status === "ok" ? ado.fetchedAt : null,
    github.status === "ok" ? github.fetchedAt : null,
  ]
    .filter(Boolean)
    .sort()
    .at(-1) ?? null

  const todaysFocusEmails =
    workiq.status === "ok" ? selectTodaysFocusEmails(workiq.data.emails) : []
  const todaysFocusEmailIds = new Set(todaysFocusEmails.map((e) => e.id))
  const commsEmails =
    workiq.status === "ok"
      ? workiq.data.emails.filter((e) => !todaysFocusEmailIds.has(e.id))
      : []

  return (
    <DashboardContent
      workiq={workiq}
      ado={ado}
      github={github}
      hello={hello}
      focusEmails={todaysFocusEmails}
      commsEmails={commsEmails}
      fetchedAt={latestFetchedAt}
    />
  )
}

export const dynamic = "force-dynamic"
