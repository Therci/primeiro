"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import type { CalendarEvent, CalendarFilters, CalendarStats, ViewMode } from "@/lib/types"
import { getWeekStart, getWeekEnd, getMonthStart, getMonthEnd, isToday } from "@/lib/utils"

interface UseCalendarEventsReturn {
  events: CalendarEvent[]
  filteredEvents: CalendarEvent[]
  stats: CalendarStats
  loading: boolean
  error: string | null
  currentDate: Date
  viewMode: ViewMode
  filters: CalendarFilters
  // Actions
  setCurrentDate: (date: Date) => void
  setViewMode: (mode: ViewMode) => void
  setFilters: (filters: Partial<CalendarFilters>) => void
  navigatePeriod: (direction: "prev" | "next") => void
  refreshEvents: () => Promise<void>
}

export function useCalendarEvents(): UseCalendarEventsReturn {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>("week")
  const [filters, setFiltersState] = useState<CalendarFilters>({
    auditorium: "todos",
    dateRange: {
      start: new Date(),
      end: new Date(),
    },
    searchTerm: "",
  })

  // Calcular período baseado na visualização atual
  const getPeriodRange = useCallback((date: Date, mode: ViewMode) => {
    if (mode === "week") {
      return {
        start: getWeekStart(date),
        end: getWeekEnd(date),
      }
    } else {
      return {
        start: getMonthStart(date),
        end: getMonthEnd(date),
      }
    }
  }, [])

  // Carregar eventos
  const loadEvents = useCallback(
    async (date: Date, mode: ViewMode) => {
      try {
        setLoading(true)
        setError(null)

        const { start, end } = getPeriodRange(date, mode)

        // Expandir o período para incluir mais contexto (3 meses para trás e para frente)
        const expandedStart = new Date(start)
        expandedStart.setMonth(start.getMonth() - 3)

        const expandedEnd = new Date(end)
        expandedEnd.setMonth(end.getMonth() + 3)

        const resp = await fetch(`/api/events?start=${expandedStart.toISOString()}&end=${expandedEnd.toISOString()}`)

        if (!resp.ok) {
          throw new Error(`Erro HTTP: ${resp.status}`)
        }

        const data = await resp.json()
        const rawEvents = data.events || []

        // 🔄 Deserializar datas ISO -> Date com validação
        const fetchedEvents = rawEvents
          .map((e: any) => {
            try {
              const startTime = new Date(e.startTime)
              const endTime = new Date(e.endTime)

              // Validar se as datas são válidas
              if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
                console.warn("Evento com data inválida ignorado:", e.id)
                return null
              }

              return {
                ...e,
                startTime,
                endTime,
              }
            } catch (err) {
              console.warn("Erro ao processar evento:", e.id, err)
              return null
            }
          })
          .filter(Boolean) as CalendarEvent[]

        setEvents(fetchedEvents)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Erro desconhecido ao carregar eventos"
        setError(errorMessage)
        console.error("❌ Erro ao carregar eventos:", err)
        // Em caso de erro, manter eventos existentes se houver
        if (events.length === 0) {
          setEvents([])
        }
      } finally {
        setLoading(false)
      }
    },
    [getPeriodRange, events.length],
  )

  // Filtrar eventos
  const filteredEvents = useMemo(() => {
    try {
      return events.filter((event) => {
        // Filtro por auditório
        if (filters.auditorium !== "todos" && event.auditorium !== filters.auditorium) {
          return false
        }

        // Filtro por busca
        if (filters.searchTerm) {
          const q = filters.searchTerm.toLowerCase()
          if (
            !event.title.toLowerCase().includes(q) &&
            !event.description?.toLowerCase().includes(q) &&
            !event.location?.toLowerCase().includes(q) &&
            !event.auditorium?.toLowerCase().includes(q)
          ) {
            return false
          }
        }

        return true
      })
    } catch (err) {
      console.error("Erro ao filtrar eventos:", err)
      return events // Retornar eventos sem filtro em caso de erro
    }
  }, [events, filters])

  // Calcular estatísticas
  const stats = useMemo<CalendarStats>(() => {
    try {
      const today = new Date()
      const weekStart = getWeekStart(today)
      const weekEnd = getWeekEnd(today)

      const todayEvents = filteredEvents.filter((e) => isToday(e.startTime)).length
      const weekEvents = filteredEvents.filter((e) => e.startTime >= weekStart && e.startTime <= weekEnd).length
      const auditoriums = new Set(filteredEvents.map((e) => e.auditorium))
      const upcomingEvents = filteredEvents.filter((e) => e.startTime > today).length

      return {
        todayEvents,
        weekEvents,
        totalAuditoriums: auditoriums.size,
        upcomingEvents,
      }
    } catch (err) {
      console.error("Erro ao calcular estatísticas:", err)
      return {
        todayEvents: 0,
        weekEvents: 0,
        totalAuditoriums: 0,
        upcomingEvents: 0,
      }
    }
  }, [filteredEvents])

  // Navegar períodos
  const navigatePeriod = useCallback(
    (direction: "prev" | "next") => {
      try {
        const newDate = new Date(currentDate)

        if (viewMode === "week") {
          newDate.setDate(currentDate.getDate() + (direction === "next" ? 7 : -7))
        } else {
          newDate.setMonth(currentDate.getMonth() + (direction === "next" ? 1 : -1))
        }

        setCurrentDate(newDate)
      } catch (err) {
        console.error("Erro ao navegar período:", err)
      }
    },
    [currentDate, viewMode],
  )

  // Atualizar filtros
  const setFilters = useCallback((newFilters: Partial<CalendarFilters>) => {
    try {
      setFiltersState((prev) => ({
        ...prev,
        ...newFilters,
      }))
    } catch (err) {
      console.error("Erro ao atualizar filtros:", err)
    }
  }, [])

  // Refresh manual
  const refreshEvents = useCallback(async () => {
    try {
      await loadEvents(currentDate, viewMode)
    } catch (err) {
      console.error("Erro ao atualizar eventos:", err)
    }
  }, [currentDate, viewMode, loadEvents])

  // Efeito para carregar eventos quando data ou modo mudam
  useEffect(() => {
    loadEvents(currentDate, viewMode)
  }, [currentDate, viewMode, loadEvents])

  return {
    events,
    filteredEvents,
    stats,
    loading,
    error,
    currentDate,
    viewMode,
    filters,
    setCurrentDate,
    setViewMode,
    setFilters,
    navigatePeriod,
    refreshEvents,
  }
}
