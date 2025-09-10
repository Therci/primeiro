import "server-only"

import type { CalendarEvent, GoogleCalendarConfig } from "@/lib/types"
import { extractAuditoriumFromLocation, getAuditoriumColor } from "@/lib/utils"

/*  ███  NÃO USE NEXT_PUBLIC_*  ███  */
const CONFIG: GoogleCalendarConfig = {
  apiKey: process.env.GOOGLE_CALENDAR_API_KEY || "",
  calendarId: process.env.GOOGLE_CALENDAR_ID || "",
  timeZone: "America/Sao_Paulo",
  maxResults: 250,
}

interface GoogleCalendarEvent {
  id: string
  summary: string
  description?: string
  start: { dateTime?: string; date?: string }
  end: { dateTime?: string; date?: string }
  location?: string
  status: string
  creator?: { email: string }
  htmlLink: string
}

interface GoogleCalendarResponse {
  items: GoogleCalendarEvent[]
}

export class GoogleCalendarService {
  private static instance: GoogleCalendarService
  private cache = new Map<string, { data: CalendarEvent[]; ts: number }>()
  private readonly CACHE_MS = 5 * 60 * 1000

  static get(): GoogleCalendarService {
    if (!this.instance) this.instance = new GoogleCalendarService()
    return this.instance
  }

  async getEvents(start: Date, end: Date): Promise<CalendarEvent[]> {
    const key = `${start.toISOString()}-${end.toISOString()}`
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.ts < this.CACHE_MS) return cached.data

    if (!CONFIG.apiKey || !CONFIG.calendarId) return []

    const url = new URL(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CONFIG.calendarId)}/events`,
    )
    url.searchParams.set("key", CONFIG.apiKey)
    url.searchParams.set("timeMin", start.toISOString())
    url.searchParams.set("timeMax", end.toISOString())
    url.searchParams.set("singleEvents", "true")
    url.searchParams.set("orderBy", "startTime")
    url.searchParams.set("maxResults", CONFIG.maxResults.toString())
    url.searchParams.set("timeZone", CONFIG.timeZone)

    const res = await fetch(url.toString())
    if (!res.ok) return []

    const data: GoogleCalendarResponse = await res.json()
    const events = data.items?.map(this.transform).filter(Boolean) as CalendarEvent[]
    this.cache.set(key, { data: events, ts: Date.now() })
    return events
  }

  private transform = (g: GoogleCalendarEvent): CalendarEvent | null => {
    const isAllDay = !g.start.dateTime
    const startTime = new Date(g.start.dateTime || g.start.date || "")
    const endTime = new Date(g.end.dateTime || g.end.date || "")
    if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) return null

    const auditorium = extractAuditoriumFromLocation(g.location)
    return {
      id: g.id,
      title: g.summary || "Sem título",
      description: g.description,
      startTime,
      endTime,
      isAllDay,
      auditorium,
      location: g.location,
      color: getAuditoriumColor(auditorium),
      status: g.status as "confirmed" | "tentative" | "cancelled",
      creator: g.creator?.email,
      url: g.htmlLink,
    }
  }
}

export const googleCalendarSrv = GoogleCalendarService.get()
