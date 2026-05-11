export interface HelloData {
  userName: string
  adoBaseUrl: string
  today: TodayPlan
  week: WeekDay[]
}

export interface TodayPlan {
  date: string
  dayOfWeek: string
  salutation: string
  greeting: string
  agentAnalysis: string
  flowRecommendationReason: string
  suggestedFlow: FlowBlock[]
  conflicts: Conflict[]
  meetingRecommendations: MeetingRecommendation[]
  focusReason: string
  priorityRanking: PriorityRanking[]
  emailActions: EmailAction[]
  stateChanges: StateChange[]
}

export interface StateChange {
  workItemId: number
  title: string
  previousState: string
  newState: string
}

export interface MeetingRecommendation {
  meetingTitle: string
  recommended: boolean
  reason: string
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
  reason: string
}

export interface WeekDay {
  date: string
  dayOfWeek: string
  meetingCount: number
  meetingHours: number
  focus: string
  reason: string
  isPast: boolean
}
