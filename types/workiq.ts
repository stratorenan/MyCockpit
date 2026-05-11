export interface WorkIQData {
  meetings: Meeting[]
  emails: Email[]
}

export interface Meeting {
  id: string
  title: string
  startTime: string
  endTime: string
  attendeeCount: number
  status: "accepted" | "tentative" | "declined" | "none"
  webUrl: string
  joinLink: string | null
}

export interface Email {
  id: string
  senderName: string
  subject: string
  bodyPreview: string
  receivedAt: string
  isRead: boolean
  isImportant: boolean
  webUrl: string
}
