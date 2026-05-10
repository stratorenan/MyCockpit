import { readHelloData } from "@/lib/data"
import { SummaryContent } from "@/components/summary/summary-content"

export default async function SummaryPage() {
  const hello = await readHelloData()
  return <SummaryContent result={hello} />
}

export const dynamic = "force-dynamic"
