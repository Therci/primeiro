"use client"

import { useMemo } from "react"
import type { CalendarEvent } from "@/lib/types"
import { EventCard } from "./event-card"
import { UpcomingEventsView } from "@/components/upcoming/upcoming-events-view"
import { isSameDay, isToday } from "@/lib/utils"

interface MonthViewProps {
  events: CalendarEvent[]
  currentDate: Date
  onEventClick?: (event: CalendarEvent) => void
  onDateClick?: (date: Date) => void
}

export function MonthView({ events, currentDate, onEventClick, onDateClick }: MonthViewProps) {
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    // Primeiro dia do mês
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)

    // Começar no domingo da semana que contém o primeiro dia
    const startDate = new Date(firstDay)
    startDate.setDate(firstDay.getDate() - firstDay.getDay())

    // Terminar no sábado da semana que contém o último dia
    const endDate = new Date(lastDay)
    endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()))

    const days = []
    const current = new Date(startDate)

    while (current <= endDate) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }

    return days
  }, [currentDate])

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => isSameDay(event.startTime, date))
  }

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth()
  }

  // Filtrar eventos do mês atual para a lista de próximos
  const monthEvents = useMemo(() => {
    return events.filter((event) => {
      const eventMonth = event.startTime.getMonth()
      const eventYear = event.startTime.getFullYear()
      return eventMonth === currentDate.getMonth() && eventYear === currentDate.getFullYear()
    })
  }, [events, currentDate])

  const weekDayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

  return (
    <div className="space-y-6">
      {/* Calendário mensal */}
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        {/* Header com dias da semana */}
        <div className="grid grid-cols-7 border-b bg-gray-50">
          {weekDayNames.map((day) => (
            <div key={day} className="p-2 lg:p-3 text-center text-xs lg:text-sm font-medium text-muted-foreground">
              {day}
            </div>
          ))}
        </div>

        {/* Grid do mês */}
        <div className="grid grid-cols-7 auto-rows-fr min-h-96 lg:min-h-[500px]">
          {monthDays.map((date, index) => {
            const dayEvents = getEventsForDate(date)
            const isCurrentDay = isToday(date)
            const isOtherMonth = !isCurrentMonth(date)

            return (
              <div
                key={index}
                className={`border-r border-b last:border-r-0 p-1 lg:p-2 cursor-pointer hover:bg-gray-50/50 transition-colors min-h-20 lg:min-h-24 ${
                  isOtherMonth ? "bg-gray-50/30" : ""
                }`}
                onClick={() => onDateClick?.(date)}
              >
                {/* Número do dia */}
                <div
                  className={`text-sm lg:text-base font-medium mb-1 ${
                    isCurrentDay
                      ? "bg-primary text-white rounded-full w-6 h-6 lg:w-7 lg:h-7 flex items-center justify-center text-xs lg:text-sm"
                      : isOtherMonth
                        ? "text-muted-foreground"
                        : "text-gray-900"
                  }`}
                >
                  {date.getDate()}
                </div>

                {/* Eventos */}
                <div className="space-y-0.5">
                  {dayEvents.slice(0, 3).map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onClick={(e) => {
                        e.stopPropagation()
                        onEventClick?.(event)
                      }}
                      compact
                      minimal
                    />
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-muted-foreground text-center bg-gray-100 rounded px-1 py-0.5">
                      +{dayEvents.length - 3}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Lista de próximos eventos do mês */}
      <div className="lg:hidden">
        <UpcomingEventsView
          events={monthEvents}
          onEventClick={onEventClick}
          title="Eventos do Mês"
          showOnlyMonth={true}
        />
      </div>
    </div>
  )
}
