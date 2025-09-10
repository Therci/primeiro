export interface CalendarEvent {
  id: string
  title: string
  description?: string
  startTime: Date
  endTime: Date
  isAllDay: boolean
  location?: string
  auditorium?: string
  color: string
  status: "confirmed" | "tentative" | "cancelled"
  creator?: string
  url?: string
}

export interface AuditoriumConfig {
  name: string
  color: string
  capacity?: number
}

export interface CalendarFilters {
  auditorium: string
  dateRange: {
    start: Date
    end: Date
  }
  searchTerm: string
}

export interface CalendarStats {
  todayEvents: number
  weekEvents: number
  totalAuditoriums: number
  upcomingEvents: number
}

export type ViewMode = "week" | "month"

export interface GoogleCalendarConfig {
  apiKey: string
  calendarId: string
  timeZone: string
  maxResults: number
}
