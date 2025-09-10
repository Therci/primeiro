"use client"

import type React from "react"

import type { CalendarEvent } from "@/lib/types"
import { formatTime, getEventDuration } from "@/lib/utils"
import { Clock, MapPin } from "lucide-react"

interface EventCardProps {
  event: CalendarEvent
  onClick?: (e: React.MouseEvent) => void
  compact?: boolean
  minimal?: boolean
}

export function EventCard({ event, onClick, compact = false, minimal = false }: EventCardProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    onClick?.(e)
  }

  if (minimal) {
    return (
      <div
        className="text-xs p-1 rounded cursor-pointer hover:opacity-80 transition-opacity truncate"
        style={{ backgroundColor: event.color, color: "white" }}
        onClick={handleClick}
        title={event.title}
      >
        {event.title}
      </div>
    )
  }

  if (compact) {
    return (
      <div
        className="p-2 rounded-lg cursor-pointer hover:shadow-md transition-shadow border-l-4"
        style={{ borderLeftColor: event.color }}
        onClick={handleClick}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm text-gray-900 truncate">{event.title}</h4>
            {!event.isAllDay && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <Clock className="h-3 w-3" />
                <span>{formatTime(event.startTime)}</span>
              </div>
            )}
            {event.auditorium && event.auditorium !== "Não especificado" && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <MapPin className="h-3 w-3" />
                <span className="truncate">{event.auditorium}</span>
              </div>
            )}
          </div>
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: event.color }}
            aria-hidden="true"
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className="p-4 rounded-lg cursor-pointer hover:shadow-lg transition-shadow border-l-4 bg-white"
      style={{ borderLeftColor: event.color }}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 mb-2">{event.title}</h3>

          <div className="space-y-2 text-sm text-muted-foreground">
            {!event.isAllDay && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>
                  {formatTime(event.startTime)} - {formatTime(event.endTime)}
                </span>
                <span className="text-xs">({getEventDuration(event)})</span>
              </div>
            )}

            {event.auditorium && event.auditorium !== "Não especificado" && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{event.auditorium}</span>
              </div>
            )}
          </div>

          {event.description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{event.description}</p>}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: event.color }} aria-hidden="true" />
          {event.isAllDay && <span className="text-xs text-muted-foreground">Dia inteiro</span>}
        </div>
      </div>
    </div>
  )
}
