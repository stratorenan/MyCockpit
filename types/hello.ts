export interface HelloData {
  today: TodayPlan
  week: WeekDay[]
}

export interface TodayPlan {
  date: string
  dayOfWeek: string
  greeting: string
  agentAnalysis: string
  schedule: ScheduleEntry[]
  suggestedFlow: FlowBlock[]
  conflicts: Conflict[]
  priorityRanking: PriorityRanking[]
  emailActions: EmailAction[]
}

export interface ScheduleEntry {
  startTime: string
  endTime: string
  title: string
  status: "busy" | "tentative"
  attendeeCount?: number
  joinLink?: string
  isConflict: boolean
  isRecommended: boolean
  recommendationReason?: string
}

export interface FlowBlock {
  startTime: string
  endTime: string
  activity: string
  type: "deep-work" | "admin" | "meeting" | "break"
  reason: string
  relatedWorkItemId?: number
}

export interface Conflict {
  startTime: string
  endTime: string
  meetingTitles: string[]
  recommendation: string
  reason: string
}

export interface PriorityRanking {
  workItemId: number
  priority: "P0" | "P1" | "P2" | "P3"
  reason: string
}

export interface EmailAction {
  subject: string
  action: string
  urgency: "high" | "medium" | "low"
}

export interface WeekDay {
  date: string
  dayOfWeek: string
  meetingCount: number
  meetingHours: number
  focus: string
  isPast?: boolean
}
