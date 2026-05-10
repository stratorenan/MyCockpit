export interface HelloData {
  today: TodayPlan
  restOfWeek: WeekDay[]
}

export interface TodayPlan {
  date: string
  dayOfWeek: string
  schedule: ScheduleBlock[]
  conflicts: Conflict[]
  priorities: PriorityItem[]
  emailActions: EmailAction[]
  suggestedFlow: FlowBlock[]
  flowRecommendationReason?: string
  topPriorityReason?: string
}

export interface ScheduleBlock {
  startTime: string
  endTime: string
  title: string
  type: "meeting" | "deep-work" | "admin" | "break"
  status?: string
  attendeeCount?: number
  joinLink?: string
  isConflict?: boolean
  suggestedFocus?: string
  recommendationReason?: string
}

export interface Conflict {
  startTime: string
  endTime: string
  meetings: string[]
  recommendation: string
}

export interface PriorityItem {
  id: number
  title: string
  state: string
  type: string
  priority: "P0" | "P1" | "P2" | "P3"
  priorityLabel: string
  dueDate: string | null
  webUrl: string
  recommendationReason?: string
}

export interface EmailAction {
  sender: string
  subject: string
  action: string
  urgency: "high" | "medium" | "low"
}

export interface FlowBlock {
  startTime: string
  endTime: string
  activity: string
  type: "deep-work" | "admin" | "meeting" | "break"
  relatedWorkItem?: number
}

export interface WeekDay {
  date: string
  dayOfWeek: string
  meetingCount: number
  meetingHours: number
  dueDates: string[]
  focus: string
}
