"use client"

import { useMemo, useState } from "react"
import type { CalendarEvent } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { BarChart3, CalendarIcon, Clock, RotateCcw, ChevronDown } from "lucide-react"
import { formatDate, getMonthStart, getMonthEnd } from "@/lib/utils"

interface StatisticsViewProps {
  events: CalendarEvent[]
  loading?: boolean
}

interface AuditoriumStats {
  name: string
  count: number
  percentage: number
  color: string
  totalHours: number
}

interface TimeStats {
  hour: number
  count: number
  label: string
}

interface DayStats {
  day: string
  count: number
  dayIndex: number
}

interface StatusStats {
  status: string
  count: number
  color: string
}

// Melhorar o componente SimpleBarChart para melhor visualização
function SimpleBarChart({ data, color = "#3b82f6" }: { data: any[]; color?: string }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div>Sem dados para exibir</div>
      </div>
    )
  }

  const maxValue = Math.max(...data.map((item) => item.count))

  return (
    <div className="h-full flex items-end justify-center gap-1 p-6">
      {data.map((item, index) => {
        const height = maxValue > 0 ? (item.count / maxValue) * 100 : 0

        return (
          <div key={index} className="flex flex-col items-center gap-3 flex-1 max-w-16">
            {/* Valor acima da barra */}
            <div className="text-sm font-semibold text-gray-700 min-h-[20px]">{item.count > 0 ? item.count : ""}</div>

            {/* Container da barra com altura fixa */}
            <div className="relative w-full h-32 flex items-end">
              <div
                className="w-full rounded-t-md transition-all duration-500 hover:opacity-80 shadow-sm"
                style={{
                  height: `${Math.max(height, item.count > 0 ? 8 : 0)}%`,
                  backgroundColor: color,
                  minHeight: item.count > 0 ? "8px" : "0px",
                }}
              />
            </div>

            {/* Label abaixo da barra */}
            <div className="text-xs font-medium text-gray-600 text-center w-full">{item.label || item.day || ""}</div>
          </div>
        )
      })}
    </div>
  )
}

// Componente de gráfico de pizza simples usando CSS
function SimplePieChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div>Sem dados para exibir</div>
      </div>
    )
  }

  const total = data.reduce((sum, item) => sum + item.count, 0)

  return (
    <div className="h-full flex items-center justify-center">
      <div className="relative w-32 h-32">
        {/* Círculo de fundo */}
        <div className="absolute inset-0 rounded-full bg-gray-200" />

        {/* Segmentos do gráfico */}
        {data.map((item, index) => {
          const percentage = (item.count / total) * 100
          const rotation = data.slice(0, index).reduce((sum, prevItem) => sum + (prevItem.count / total) * 360, 0)

          return (
            <div
              key={index}
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(from ${rotation}deg, ${item.color || "#3b82f6"} 0deg, ${item.color || "#3b82f6"} ${percentage * 3.6}deg, transparent ${percentage * 3.6}deg)`,
              }}
            />
          )
        })}

        {/* Centro branco */}
        <div className="absolute inset-4 rounded-full bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="text-lg font-bold">{total}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function StatisticsView({ events, loading = false }: StatisticsViewProps) {
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>(() => {
    const now = new Date()
    return {
      from: getMonthStart(now),
      to: getMonthEnd(now),
    }
  })

  const filteredEvents = useMemo(() => {
    if (!events || !Array.isArray(events)) return []
    if (!dateRange.from || !dateRange.to) return events

    try {
      return events.filter((event) => {
        if (!event || !event.startTime || !event.endTime) return false

        const eventStart = new Date(event.startTime)
        const eventEnd = new Date(event.endTime)
        const rangeStart = new Date(dateRange.from!)
        const rangeEnd = new Date(dateRange.to!)

        // Verificar se as datas são válidas
        if (isNaN(eventStart.getTime()) || isNaN(eventEnd.getTime())) return false

        return (
          (eventStart >= rangeStart && eventStart <= rangeEnd) ||
          (eventEnd >= rangeStart && eventEnd <= rangeEnd) ||
          (eventStart <= rangeStart && eventEnd >= rangeEnd)
        )
      })
    } catch (error) {
      console.error("Erro ao filtrar eventos:", error)
      return []
    }
  }, [events, dateRange])

  const stats = useMemo(() => {
    if (!filteredEvents || filteredEvents.length === 0) return null

    try {
      const now = new Date()

      const totalEvents = filteredEvents.length
      const pastEvents = filteredEvents.filter((e) => e.endTime && new Date(e.endTime) < now).length
      const futureEvents = filteredEvents.filter((e) => e.startTime && new Date(e.startTime) > now).length
      const todayEvents = filteredEvents.filter((e) => {
        if (!e.startTime) return false
        const eventDate = new Date(e.startTime)
        return eventDate.toDateString() === now.toDateString()
      }).length

      const auditoriumMap = new Map<string, { count: number; totalMinutes: number; color: string }>()

      filteredEvents.forEach((event) => {
        if (!event || !event.startTime || !event.endTime) return

        const auditorium = event.auditorium || "Não especificado"
        const startTime = new Date(event.startTime)
        const endTime = new Date(event.endTime)

        if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) return

        const duration = endTime.getTime() - startTime.getTime()
        const minutes = Math.round(duration / (1000 * 60))

        if (!auditoriumMap.has(auditorium)) {
          auditoriumMap.set(auditorium, { count: 0, totalMinutes: 0, color: event.color || "#3b82f6" })
        }

        const current = auditoriumMap.get(auditorium)!
        current.count++
        current.totalMinutes += minutes
      })

      const auditoriumStats: AuditoriumStats[] = Array.from(auditoriumMap.entries())
        .map(([name, data]) => ({
          name,
          count: data.count,
          percentage: Math.round((data.count / totalEvents) * 100),
          color: data.color,
          totalHours: Math.round((data.totalMinutes / 60) * 10) / 10,
        }))
        .sort((a, b) => b.count - a.count)

      const hourMap = new Map<number, number>()
      filteredEvents.forEach((event) => {
        if (!event || !event.startTime || event.isAllDay) return

        const startTime = new Date(event.startTime)
        if (isNaN(startTime.getTime())) return

        const hour = startTime.getHours()
        hourMap.set(hour, (hourMap.get(hour) || 0) + 1)
      })

      const timeStats: TimeStats[] = Array.from(hourMap.entries())
        .map(([hour, count]) => ({
          hour,
          count,
          label: `${hour.toString().padStart(2, "0")}:00`,
        }))
        .sort((a, b) => a.hour - b.hour)

      const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
      const dayMap = new Map<number, number>()

      filteredEvents.forEach((event) => {
        if (!event || !event.startTime) return

        const startTime = new Date(event.startTime)
        if (isNaN(startTime.getTime())) return

        const dayIndex = startTime.getDay()
        dayMap.set(dayIndex, (dayMap.get(dayIndex) || 0) + 1)
      })

      const dayStats: DayStats[] = dayNames.map((day, index) => ({
        day,
        count: dayMap.get(index) || 0,
        dayIndex: index,
      }))

      const totalHours = filteredEvents.reduce((acc, e) => {
        if (!e || !e.startTime || !e.endTime || e.isAllDay) return acc

        const startTime = new Date(e.startTime)
        const endTime = new Date(e.endTime)

        if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) return acc

        const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)
        return acc + duration
      }, 0)

      return {
        totalEvents,
        pastEvents,
        futureEvents,
        todayEvents,
        totalHours: Math.round(totalHours * 10) / 10,
        auditoriumStats,
        timeStats,
        dayStats,
      }
    } catch (error) {
      console.error("Erro ao calcular estatísticas:", error)
      return null
    }
  }, [filteredEvents])

  const handleResetToCurrentMonth = () => {
    try {
      const now = new Date()
      setDateRange({
        from: getMonthStart(now),
        to: getMonthEnd(now),
      })
    } catch (error) {
      console.error("Erro ao resetar período:", error)
    }
  }

  const formatPeriodText = () => {
    try {
      if (!dateRange.from || !dateRange.to) return "Período não selecionado"

      const isSameMonth =
        dateRange.from.getMonth() === dateRange.to.getMonth() &&
        dateRange.from.getFullYear() === dateRange.to.getFullYear()

      if (isSameMonth) {
        return new Intl.DateTimeFormat("pt-BR", {
          month: "long",
          year: "numeric",
        }).format(dateRange.from)
      }

      return `${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}`
    } catch (error) {
      console.error("Erro ao formatar período:", error)
      return "Período inválido"
    }
  }

  if (!events || !Array.isArray(events)) {
    return (
      <div className="bg-white rounded-lg border shadow-sm min-h-96 flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-12 w-12 lg:h-16 lg:w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Erro ao carregar dados</h3>
          <p className="text-muted-foreground">Não foi possível carregar os eventos para análise.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg border shadow-sm min-h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando estatísticas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Seletor de período */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Período de Análise
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.from ? (
                      dateRange.to ? (
                        <>
                          {formatDate(dateRange.from)} - {formatDate(dateRange.to)}
                        </>
                      ) : (
                        formatDate(dateRange.from)
                      )
                    ) : (
                      <span>Selecionar período</span>
                    )}
                    <ChevronDown className="ml-auto h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange.from}
                    selected={dateRange}
                    onSelect={(range) => setDateRange(range || { from: undefined, to: undefined })}
                    numberOfMonths={1}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <Button variant="outline" onClick={handleResetToCurrentMonth}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Mês Atual
            </Button>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            Analisando {filteredEvents.length} eventos no período: {formatPeriodText()}
          </div>
        </CardContent>
      </Card>

      {!stats ? (
        <div className="bg-white rounded-lg border shadow-sm min-h-96 flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 lg:h-16 lg:w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Sem dados para análise</h3>
            <p className="text-muted-foreground">Não há eventos no período selecionado.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Métricas principais */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalEvents}</div>
                <p className="text-xs text-muted-foreground">eventos no período</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Futuros</CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.futureEvents}</div>
                <p className="text-xs text-muted-foreground">eventos agendados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Horas</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{stats.totalHours}h</div>
                <p className="text-xs text-muted-foreground">duração total</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Hoje</CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{stats.todayEvents}</div>
                <p className="text-xs text-muted-foreground">eventos hoje</p>
              </CardContent>
            </Card>
          </div>

          {/* Uso de Auditórios */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuição por Auditório</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Lista detalhada */}
                <div className="space-y-4">
                  {stats.auditoriumStats.map((auditorium) => (
                    <div key={auditorium.name} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: auditorium.color }} />
                          <span className="font-medium">{auditorium.name}</span>
                        </div>
                        <div className="flex items-center gap-4 text-muted-foreground">
                          <span>{auditorium.count} eventos</span>
                          <span>{auditorium.totalHours}h</span>
                          <span className="font-medium">{auditorium.percentage}%</span>
                        </div>
                      </div>
                      <Progress value={auditorium.percentage} className="h-2" />
                    </div>
                  ))}
                </div>

                {/* Gráfico de pizza simples */}
                <div className="h-64">
                  {stats.auditoriumStats.length > 0 && <SimplePieChart data={stats.auditoriumStats} />}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Gráficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Horários */}
            {stats.timeStats.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Distribuição por Horário
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Horários de início dos eventos (apenas eventos com horário específico)
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <SimpleBarChart data={stats.timeStats} color="#3b82f6" />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Dias da semana */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Distribuição por Dia da Semana
                </CardTitle>
                <p className="text-sm text-muted-foreground">Quantidade de eventos por dia da semana</p>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <SimpleBarChart data={stats.dayStats} color="#10b981" />
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
