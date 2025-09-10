"use client"

import { useMemo } from "react"
import type { CalendarEvent } from "@/lib/types"
import { EventCard } from "@/components/calendar/event-card"
import { Badge } from "@/components/ui/badge"
import { formatDate, formatTime, isToday } from "@/lib/utils"
import { Calendar, Clock, TrendingUp } from "lucide-react"

interface UpcomingEventsViewProps {
  events: CalendarEvent[]
  loading?: boolean
  onEventClick?: (event: CalendarEvent) => void
  title?: string
  showOnlyMonth?: boolean
}

interface EventWithTag {
  event: CalendarEvent
  tag: string
  tagColor: string
  priority: number
}

export function UpcomingEventsView({
  events,
  loading = false,
  onEventClick,
  title = "Próximos Eventos",
  showOnlyMonth = false,
}: UpcomingEventsViewProps) {
  const upcomingEvents = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)
    const nextWeek = new Date(today)
    nextWeek.setDate(today.getDate() + 7)
    const nextMonth = new Date(today)
    nextMonth.setMonth(today.getMonth() + 1)

    // Filtrar eventos baseado no modo
    const filteredEvents = showOnlyMonth
      ? events.filter((event) => event.startTime >= now && event.startTime.getMonth() === now.getMonth()) // Eventos futuros do mês
      : events.filter((event) => event.startTime >= now) // Todos os eventos futuros

    // Adicionar tags e prioridades
    const eventsWithTags: EventWithTag[] = filteredEvents.map((event) => {
      const eventDate = new Date(event.startTime.getFullYear(), event.startTime.getMonth(), event.startTime.getDate())
      const diffInDays = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      const diffInHours = Math.ceil((event.startTime.getTime() - now.getTime()) / (1000 * 60 * 60))

      let tag = ""
      let tagColor = ""
      let priority = 0

      if (showOnlyMonth) {
        // Para visualização mensal, usar tags mais simples
        if (isToday(event.startTime)) {
          tag = "HOJE"
          tagColor = "bg-blue-100 text-blue-800 border-blue-200"
          priority = 1
        } else if (diffInDays === 1) {
          tag = "AMANHÃ"
          tagColor = "bg-green-100 text-green-800 border-green-200"
          priority = 2
        } else if (diffInDays <= 7) {
          tag = "ESTA SEMANA"
          tagColor = "bg-purple-100 text-purple-800 border-purple-200"
          priority = 3
        } else {
          tag = "ESTE MÊS"
          tagColor = "bg-yellow-100 text-yellow-800 border-yellow-200"
          priority = 4
        }
      } else {
        // Tags completas para visualização geral
        if (isToday(event.startTime)) {
          if (diffInHours <= 1) {
            tag = "AGORA"
            tagColor = "bg-red-100 text-red-800 border-red-200"
            priority = 1
          } else if (diffInHours <= 3) {
            tag = "EM BREVE"
            tagColor = "bg-orange-100 text-orange-800 border-orange-200"
            priority = 2
          } else {
            tag = "HOJE"
            tagColor = "bg-blue-100 text-blue-800 border-blue-200"
            priority = 3
          }
        } else if (diffInDays === 1) {
          tag = "AMANHÃ"
          tagColor = "bg-green-100 text-green-800 border-green-200"
          priority = 4
        } else if (diffInDays <= 3) {
          tag = "ESTA SEMANA"
          tagColor = "bg-purple-100 text-purple-800 border-purple-200"
          priority = 5
        } else if (diffInDays <= 7) {
          tag = "PRÓXIMA SEMANA"
          tagColor = "bg-indigo-100 text-indigo-800 border-indigo-200"
          priority = 6
        } else if (diffInDays <= 14) {
          tag = "EM 2 SEMANAS"
          tagColor = "bg-pink-100 text-pink-800 border-pink-200"
          priority = 7
        } else if (diffInDays <= 30) {
          tag = "ESTE MÊS"
          tagColor = "bg-yellow-100 text-yellow-800 border-yellow-200"
          priority = 8
        } else if (diffInDays <= 60) {
          tag = "PRÓXIMO MÊS"
          tagColor = "bg-teal-100 text-teal-800 border-teal-200"
          priority = 9
        } else {
          tag = "FUTURO"
          tagColor = "bg-gray-100 text-gray-800 border-gray-200"
          priority = 10
        }
      }

      return {
        event,
        tag,
        tagColor,
        priority,
      }
    })

    // Ordenar por prioridade e depois por data
    return eventsWithTags.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority
      }
      return a.event.startTime.getTime() - b.event.startTime.getTime()
    })
  }, [events, showOnlyMonth])

  // Agrupar eventos por tag
  const groupedEvents = useMemo(() => {
    const groups: Record<string, EventWithTag[]> = {}

    upcomingEvents.forEach((eventWithTag) => {
      if (!groups[eventWithTag.tag]) {
        groups[eventWithTag.tag] = []
      }
      groups[eventWithTag.tag].push(eventWithTag)
    })

    return groups
  }, [upcomingEvents])

  if (loading) {
    return (
      <div className="bg-white rounded-lg border shadow-sm min-h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando próximos eventos...</p>
        </div>
      </div>
    )
  }

  if (upcomingEvents.length === 0) {
    return (
      <div className="bg-white rounded-lg border shadow-sm min-h-96 flex items-center justify-center">
        <div className="text-center">
          <Calendar className="h-12 w-12 lg:h-16 lg:w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {showOnlyMonth ? "Nenhum evento no mês" : "Nenhum evento próximo"}
          </h3>
          <p className="text-muted-foreground">
            {showOnlyMonth
              ? "Não há eventos agendados para este mês."
              : "Não há eventos agendados para os próximos dias."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      {/* Header */}
      <div className="p-4 lg:p-6 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg lg:text-xl font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-muted-foreground">
                {upcomingEvents.length} evento{upcomingEvents.length !== 1 ? "s" : ""} agendado
                {upcomingEvents.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de eventos */}
      <div className="max-h-[400px] lg:max-h-[500px] overflow-y-auto scroll-smooth">
        <div className="p-4 lg:p-6 space-y-6">
          {Object.entries(groupedEvents).map(([tag, eventsInGroup]) => (
            <div key={tag} className="space-y-3">
              {/* Tag do grupo */}
              <div className="flex items-center gap-3">
                <Badge variant="outline" className={eventsInGroup[0].tagColor}>
                  {tag}
                </Badge>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">
                  {eventsInGroup.length} evento{eventsInGroup.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Eventos do grupo */}
              <div className="space-y-3">
                {eventsInGroup.map(({ event }) => (
                  <div key={event.id} className="relative">
                    {/* Mobile: Card compacto */}
                    <div className="lg:hidden">
                      <div
                        className="p-4 rounded-lg border-l-4 bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer"
                        style={{ borderLeftColor: event.color }}
                        onClick={() => onEventClick?.(event)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 mb-1 truncate">{event.title}</h4>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{formatDate(event.startTime)}</span>
                              </div>
                              {!event.isAllDay && (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span>{formatTime(event.startTime)}</span>
                                </div>
                              )}
                            </div>
                            {event.auditorium && event.auditorium !== "Não especificado" && (
                              <div className="text-xs text-muted-foreground mt-1">{event.auditorium}</div>
                            )}
                          </div>
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0"
                            style={{ backgroundColor: event.color }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Desktop: Card expandido */}
                    <div className="hidden lg:block">
                      <EventCard event={event} onClick={() => onEventClick?.(event)} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
