"use client"

import { useMemo } from "react"
import type { CalendarEvent } from "@/lib/types"
import { EventCard } from "./event-card"
import { formatDate, getWeekStart, isSameDay, isToday } from "@/lib/utils"

interface WeekViewProps {
  events: CalendarEvent[]
  currentDate: Date
  onEventClick?: (event: CalendarEvent) => void
  onDateClick?: (date: Date) => void
}

export function WeekView({ events, currentDate, onEventClick, onDateClick }: WeekViewProps) {
  const weekDays = useMemo(() => {
    const start = getWeekStart(currentDate)
    const days = []

    for (let i = 0; i < 7; i++) {
      const date = new Date(start)
      date.setDate(start.getDate() + i)
      days.push(date)
    }

    return days
  }, [currentDate])

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => isSameDay(event.startTime, date))
  }

  return (
    <div className="h-full">
      {/* Header com dias da semana - sempre visível */}
      <div className="grid grid-cols-7 border-b bg-gray-50">
        {weekDays.map((date, index) => {
          const dayName = new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(date)
          const dayNumber = date.getDate()
          const isCurrentDay = isToday(date)

          return (
            <div
              key={index}
              className={`p-2 lg:p-4 text-center border-r last:border-r-0 cursor-pointer hover:bg-gray-100 transition-colors ${
                isCurrentDay ? "bg-primary/10 text-primary font-semibold" : ""
              }`}
              onClick={() => onDateClick?.(date)}
            >
              <div className="text-xs lg:text-sm text-muted-foreground uppercase tracking-wide">{dayName}</div>
              <div className={`text-sm lg:text-xl font-semibold mt-1 ${isCurrentDay ? "text-primary" : ""}`}>
                {dayNumber}
              </div>
            </div>
          )
        })}
      </div>

      {/* Grid de eventos - responsivo */}
      <div className="min-h-96 lg:min-h-[500px]">
        {/* Mobile: Lista vertical por dia */}
        <div className="block lg:hidden">
          <div className="divide-y">
            {weekDays.map((date) => {
              const dayEvents = getEventsForDate(date)
              const isCurrentDay = isToday(date)

              return (
                <div key={date.toISOString()} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className={`font-semibold text-sm ${isCurrentDay ? "text-primary" : "text-muted-foreground"}`}>
                      {formatDate(date)}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {dayEvents.length} evento{dayEvents.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {dayEvents.length > 0 ? (
                    <div className="space-y-2">
                      {dayEvents.map((event) => (
                        <EventCard key={event.id} event={event} onClick={() => onEventClick?.(event)} compact />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground text-sm">Nenhum evento</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Desktop: Grid de 7 colunas */}
        <div className="hidden lg:grid lg:grid-cols-7 lg:min-h-[500px]">
          {weekDays.map((date, index) => {
            const dayEvents = getEventsForDate(date)

            return (
              <div
                key={index}
                className="border-r last:border-r-0 p-2 cursor-pointer hover:bg-gray-50/50 transition-colors"
                onClick={() => onDateClick?.(date)}
              >
                <div className="space-y-1">
                  {dayEvents.slice(0, 8).map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onClick={(e) => {
                        e.stopPropagation()
                        onEventClick?.(event)
                      }}
                      compact
                    />
                  ))}
                  {dayEvents.length > 8 && (
                    <div className="text-xs text-muted-foreground p-1 text-center bg-gray-100 rounded">
                      +{dayEvents.length - 8} mais
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
