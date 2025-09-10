"use client"

import { useMemo } from "react"
import type { CalendarEvent, ViewMode } from "@/lib/types"
import { WeekView } from "./week-view"
import { MonthView } from "./month-view"
import { getWeekStart, getWeekEnd, getMonthStart, getMonthEnd } from "@/lib/utils"

interface CalendarViewProps {
  events: CalendarEvent[]
  currentDate: Date
  viewMode: ViewMode
  loading?: boolean
  onEventClick?: (event: CalendarEvent) => void
  onDateClick?: (date: Date) => void
}

export function CalendarView({
  events,
  currentDate,
  viewMode,
  loading = false,
  onEventClick,
  onDateClick,
}: CalendarViewProps) {
  // Filtrar eventos para o período atual
  const periodEvents = useMemo(() => {
    const start = viewMode === "week" ? getWeekStart(currentDate) : getMonthStart(currentDate)
    const end = viewMode === "week" ? getWeekEnd(currentDate) : getMonthEnd(currentDate)

    return events.filter((event) => {
      const eventStart = new Date(event.startTime)
      const eventEnd = new Date(event.endTime)

      // Incluir eventos que começam, terminam ou passam pelo período
      return (
        (eventStart >= start && eventStart <= end) ||
        (eventEnd >= start && eventEnd <= end) ||
        (eventStart <= start && eventEnd >= end)
      )
    })
  }, [events, currentDate, viewMode])

  if (loading) {
    return (
      <div className="bg-white rounded-lg border shadow-sm min-h-96 lg:min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando eventos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
      {viewMode === "week" ? (
        <WeekView
          events={periodEvents}
          currentDate={currentDate}
          onEventClick={onEventClick}
          onDateClick={onDateClick}
        />
      ) : (
        <MonthView
          events={periodEvents}
          currentDate={currentDate}
          onEventClick={onEventClick}
          onDateClick={onDateClick}
        />
      )}
    </div>
  )
}
