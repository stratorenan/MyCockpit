import { readAdoData } from "@/lib/data"
import { WorkItemsContent } from "@/components/workitems/workitems-content"

export default async function WorkItemsPage() {
  const ado = await readAdoData()
  const fetchedAt = ado.status === "ok" ? ado.fetchedAt : null

  return <WorkItemsContent ado={ado} fetchedAt={fetchedAt} />
}

export const dynamic = "force-dynamic"
