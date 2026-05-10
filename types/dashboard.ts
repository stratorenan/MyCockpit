export interface DataFile<T> {
  fetchedAt: string
  data: T
}

export type DataResult<T> =
  | { status: "ok"; data: T; fetchedAt: string }
  | { status: "error"; message: string }
