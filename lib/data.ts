import { readFile } from "fs/promises"
import { join } from "path"
import type { DataFile, DataResult } from "@/types/dashboard"
import type { WorkIQData } from "@/types/workiq"
import type { AdoData } from "@/types/ado"
import type { GitHubData } from "@/types/github"
import type { HelloData } from "@/types/hello"

const DATA_DIR = join(process.cwd(), "data")
const SAMPLES_DIR = join(DATA_DIR, "samples")

async function tryReadFile(filepath: string): Promise<string> {
  return readFile(filepath, "utf-8")
}

async function readDataFile<T>(filename: string): Promise<DataResult<T>> {
  const primaryPath = join(DATA_DIR, filename)
  const samplePath = join(SAMPLES_DIR, filename)

  for (const filepath of [primaryPath, samplePath]) {
    try {
      const raw = await tryReadFile(filepath)
      const parsed = JSON.parse(raw) as DataFile<T>
      return {
        status: "ok",
        data: parsed.data,
        fetchedAt: parsed.fetchedAt,
      }
    } catch (err) {
      if (
        err instanceof Error &&
        "code" in err &&
        (err as NodeJS.ErrnoException).code === "ENOENT"
      ) {
        continue // try next path
      }
      if (err instanceof SyntaxError) {
        return {
          status: "error",
          message: "Data file is corrupted. Delete it and re-run the refresh agent.",
        }
      }
      return {
        status: "error",
        message: "Failed to read data file.",
      }
    }
  }

  return {
    status: "error",
    message: "Run the refresh agent to load data.",
  }
}

export async function readWorkIQData(): Promise<DataResult<WorkIQData>> {
  return readDataFile<WorkIQData>("workiq.json")
}

export async function readAdoData(): Promise<DataResult<AdoData>> {
  return readDataFile<AdoData>("ado.json")
}

export async function readGitHubData(): Promise<DataResult<GitHubData>> {
  return readDataFile<GitHubData>("github.json")
}

export async function readHelloData(): Promise<DataResult<HelloData>> {
  return readDataFile<HelloData>("hello.json")
}
