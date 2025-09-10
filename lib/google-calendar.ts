'use server'             // ensures this file is never bundled for the client
import 'server-only'     // extra safety

import type { CalendarEvent } from './types'
import { extractAuditoriumFromLocation, getAuditoriumColor } from './utils'

const API_KEY =
  process.env.GOOGLE_CALENDAR_API_KEY ||           // preferred (non-public)
  process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY  // fallback for local tests
const CALENDAR_ID =
  process.env.GOOGLE_CALENDAR_ID ||
  process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID

if (!API_KEY || !CALENDAR_ID) {
  console.warn('⚠️ GOOGLE_CALENDAR_API_KEY / ID não definidos – o dashboard funcionará sem eventos.')
}

interface GoogleCalendarEvent {
  id: string
  summary?: string
  description?: string
  start: { dateTime?: string; date?: string }
  end: { dateTime?: string; date?: string }
  location?: string
  status: string
  creator?: { email?: string }
  htmlLink?: string
}

interface GoogleCalendarResponse {
  items?: GoogleCalendarEvent[]
}

export async function fetchGoogleEvents(
  start: Date,
  end: Date,
): Promise<CalendarEvent[]> {
  if (!API_KEY || !CALENDAR_ID) return []

  const url = new URL(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events`,
  )
  url.searchParams.set('key', API_KEY)
  url.searchParams.set('timeMin', start.toISOString())
  url.searchParams.set('timeMax', end.toISOString())
  url.searchParams.set('singleEvents', 'true')
  url.searchParams.set('orderBy', 'startTime')
  url.searchParams.set('maxResults', '250')
  url.searchParams.set('timeZone', 'America/Sao_Paulo')

  const res = await fetch(url.toString())
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    console.warn('⚠️ Google Calendar error:', res.status, err?.error?.message)
    return []
  }

  const data: GoogleCalendarResponse = await res.json()
  if (!data.items) return []

  return data.items
    .map((g) => {
      const isAllDay = !g.start?.dateTime
      const startTime = new Date(g.start?.dateTime || g.start?.date || '')
      const endTime = new Date(g.end?.dateTime || g.end?.date || '')
      if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) return null

      const auditorium = extractAuditoriumFromLocation(g.location)
      return {
        id: g.id,
        title: g.summary || 'Sem título',
        description: g.description,
        startTime,
        endTime,
        isAllDay,
        location: g.location,
        auditorium,
        color: getAuditoriumColor(auditorium),
        status: g.status as 'confirmed' | 'tentative' | 'cancelled',
        creator: g.creator?.email,
        url: g.htmlLink,
      }
    })
    .filter(Boolean) as CalendarEvent[]
}
