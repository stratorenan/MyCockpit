import { readHelloData, readAdoData, readWorkIQData } from "@/lib/data"
import { SummaryContent } from "@/components/summary/summary-content"

export default async function SummaryPage() {
  const [hello, ado, workiq] = await Promise.all([
    readHelloData(),
    readAdoData(),
    readWorkIQData(),
  ])
  return <SummaryContent hello={hello} ado={ado} workiq={workiq} />
}

export const dynamic = "force-dynamic"
