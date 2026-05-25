import { readWorkIQData } from "@/lib/data"
import { MeetingsContent } from "@/components/meetings/meetings-content"

export default async function MeetingsPage() {
  const workiq = await readWorkIQData()
  const fetchedAt = workiq.status === "ok" ? workiq.fetchedAt : null

  return <MeetingsContent workiq={workiq} fetchedAt={fetchedAt} />
}

export const dynamic = "force-dynamic"
