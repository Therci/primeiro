"use client"

import { useState, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { CalendarEvent } from "@/lib/types"
import { formatDate, formatDateTime, formatTime, getEventDuration } from "@/lib/utils"
import { FileText, Download, CalendarIcon, Copy, CheckCircle, ChevronDown, X, ArrowLeft } from "lucide-react"

interface ReportsModalProps {
  events: CalendarEvent[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface ReportConfig {
  title: string
  dateRange: { from?: Date; to?: Date }
  auditoriums: string[]
  includeStats: boolean
  includeDetails: boolean
  groupBy: "date" | "auditorium" | "none"
  format: "text" | "html" | "json"
}

export function ReportsModal({ events, open, onOpenChange }: ReportsModalProps) {
  const [config, setConfig] = useState<ReportConfig>({
    title: "Relatório de Eventos",
    dateRange: { from: undefined, to: undefined },
    auditoriums: [],
    includeStats: true,
    includeDetails: true,
    groupBy: "date",
    format: "text",
  })
  const [generatedReport, setGeneratedReport] = useState<string>("")
  const [showPreview, setShowPreview] = useState(false)
  const [copied, setCopied] = useState(false)

  // Filtrar eventos baseado na configuração
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (config.dateRange.from && config.dateRange.to) {
        const eventDate = event.startTime
        if (eventDate < config.dateRange.from || eventDate > config.dateRange.to) {
          return false
        }
      }
      if (config.auditoriums.length > 0) {
        if (!config.auditoriums.includes(event.auditorium || "Não especificado")) {
          return false
        }
      }
      return true
    })
  }, [events, config])

  // Estatísticas do relatório
  const reportStats = useMemo(() => {
    const totalEvents = filteredEvents.length
    const auditoriums = new Set(filteredEvents.map((e) => e.auditorium))
    const totalHours = filteredEvents.reduce((acc, event) => {
      if (!event.isAllDay) {
        const duration = (event.endTime.getTime() - event.startTime.getTime()) / (1000 * 60 * 60)
        return acc + duration
      }
      return acc
    }, 0)
    const statusCount = {
      confirmed: filteredEvents.filter((e) => e.status === "confirmed").length,
      tentative: filteredEvents.filter((e) => e.status === "tentative").length,
      cancelled: filteredEvents.filter((e) => e.status === "cancelled").length,
    }
    return {
      totalEvents,
      totalAuditoriums: auditoriums.size,
      totalHours: Math.round(totalHours * 10) / 10,
      statusCount,
    }
  }, [filteredEvents])

  // Gerar relatório
  const handleGenerateReport = () => {
    const now = new Date()
    const periodText =
      config.dateRange.from && config.dateRange.to
        ? `${formatDate(config.dateRange.from)} até ${formatDate(config.dateRange.to)}`
        : "Todos os períodos"

    let report = ""
    if (config.format === "text") report = generateTextReport(periodText, now)
    else if (config.format === "html") report = generateHtmlReport(periodText, now)
    else if (config.format === "json") report = generateJsonReport(periodText, now)

    setGeneratedReport(report)
    setShowPreview(true)
  }

  const generateTextReport = (periodText: string, now: Date) => {
    let report = `${config.title.toUpperCase()}\n`
    report += "=".repeat(50) + "\n\n"
    report += `📅 Período: ${periodText}\n`
    report += `📊 Total de eventos: ${reportStats.totalEvents}\n`
    report += `🏢 Auditórios: ${reportStats.totalAuditoriums}\n`
    report += `⏰ Total de horas: ${reportStats.totalHours}h\n`
    report += `🕐 Gerado em: ${formatDateTime(now)}\n\n`

    if (config.includeStats) {
      report += "ESTATÍSTICAS\n"
      report += "-".repeat(30) + "\n"
      report += `✅ Confirmados: ${reportStats.statusCount.confirmed}\n`
      report += `⚠️ Tentativos: ${reportStats.statusCount.tentative}\n`
      report += `❌ Cancelados: ${reportStats.statusCount.cancelled}\n\n`
    }

    if (config.includeDetails && filteredEvents.length > 0) {
      report += "DETALHES DOS EVENTOS\n"
      report += "-".repeat(30) + "\n\n"

      const eventsByDate = new Map<string, CalendarEvent[]>()
      filteredEvents.forEach((event) => {
        const dateKey = formatDate(event.startTime)
        if (!eventsByDate.has(dateKey)) eventsByDate.set(dateKey, [])
        eventsByDate.get(dateKey)!.push(event)
      })

      Array.from(eventsByDate.entries())
        .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
        .forEach(([date, events]) => {
          report += `📅 ${date} (${events.length} evento${events.length !== 1 ? "s" : ""})\n`
          report += "-".repeat(40) + "\n"
          events.forEach((event, index) => {
            report += `${index + 1}. ${event.title}\n`
            report += `   ${event.isAllDay ? "⏰ Dia inteiro" : `⏰ ${formatTime(event.startTime)} - ${formatTime(event.endTime)} (${getEventDuration(event)})`}\n`
            report += `   🏢 ${event.auditorium}\n`
            report += `   📊 ${event.status}\n`
            if (event.description)
              report += `   📝 ${event.description.substring(0, 100).replace(/\n/g, " ")}${event.description.length > 100 ? "..." : ""}\n`
            report += "\n"
          })
        })
    }

    if (filteredEvents.length === 0) {
      report += "❌ Nenhum evento encontrado para os critérios selecionados.\n\n"
    }

    return report
  }

  const generateHtmlReport = (periodText: string, now: Date) => `...` // Implementação omitida por brevidade
  const generateJsonReport = (periodText: string, now: Date) => `...` // Implementação omitida por brevidade

  const auditoriumOptions = useMemo(() => {
    const auditoriumMap = new Map<string, number>()
    events.forEach((event) => {
      const auditorium = event.auditorium || "Não especificado"
      auditoriumMap.set(auditorium, (auditoriumMap.get(auditorium) || 0) + 1)
    })
    return Array.from(auditoriumMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [events])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedReport)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Erro ao copiar:", error)
    }
  }

  const handleDownload = () => {
    const extension = config.format
    const mimeType = `text/${config.format}`
    const blob = new Blob([generatedReport], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${config.title.toLowerCase().replace(/\s+/g, "-")}.${extension}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleBackToConfig = () => {
    setShowPreview(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] h-[80vh] max-w-5xl p-0 gap-0 flex flex-col">
        {/* Header Dinâmico */}
        <DialogHeader className="p-4 lg:p-6 pb-3 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
              {showPreview && (
                <Button variant="ghost" size="icon" className="mr-2 h-8 w-8 p-0" onClick={handleBackToConfig}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              )}
              <FileText className="h-5 w-5" />
              {showPreview ? "Preview do Relatório" : "Gerar Relatório"}
            </DialogTitle>
            
          </div>
        </DialogHeader>

        {/* Conteúdo Principal */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* PAINEL DE CONFIGURAÇÃO */}
          <div className={`w-full lg:w-2/5 lg:border-r flex flex-col ${showPreview ? "hidden lg:flex" : "flex"}`}>
            <div className="flex-1 overflow-y-auto p-4 lg:p-6">
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Título do Relatório</Label>
                  <Input
                    value={config.title}
                    onChange={(e) => setConfig({ ...config, title: e.target.value })}
                    className="text-base"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">Período</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal text-base h-12 bg-transparent"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {config.dateRange.from && config.dateRange.to ? (
                          `${formatDate(config.dateRange.from)} - ${formatDate(config.dateRange.to)}`
                        ) : (
                          <span>Selecionar período</span>
                        )}
                        <ChevronDown className="ml-auto h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="range"
                        selected={config.dateRange}
                        onSelect={(range) =>
                          setConfig({ ...config, dateRange: range || { from: undefined, to: undefined } })
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">Auditórios (opcional)</Label>
                  <div className="border rounded-lg max-h-48 overflow-y-auto">
                    {auditoriumOptions.map((auditorium) => (
                      <div
                        key={auditorium.name}
                        className={`flex items-center justify-between p-4 border-b last:border-b-0 cursor-pointer transition-colors ${
                          config.auditoriums.includes(auditorium.name) ? "bg-primary/10" : "hover:bg-gray-50"
                        }`}
                        onClick={() =>
                          setConfig({
                            ...config,
                            auditoriums: config.auditoriums.includes(auditorium.name)
                              ? config.auditoriums.filter((a) => a !== auditorium.name)
                              : [...config.auditoriums, auditorium.name],
                          })
                        }
                      >
                        <span className="text-sm font-medium">{auditorium.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">{auditorium.count}</span>
                          {config.auditoriums.includes(auditorium.name) && (
                            <CheckCircle className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label className="text-sm font-semibold">Opções do Relatório</Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <input
                        type="checkbox"
                        id="includeStats"
                        checked={config.includeStats}
                        onChange={(e) => setConfig({ ...config, includeStats: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <Label htmlFor="includeStats" className="text-sm font-medium">
                        Incluir estatísticas resumidas
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <input
                        type="checkbox"
                        id="includeDetails"
                        checked={config.includeDetails}
                        onChange={(e) => setConfig({ ...config, includeDetails: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <Label htmlFor="includeDetails" className="text-sm font-medium">
                        Incluir detalhes completos dos eventos
                      </Label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 lg:p-6 border-t flex-shrink-0">
              <Button onClick={handleGenerateReport} className="w-full">
                <FileText className="h-4 w-4 mr-2" />
                Gerar Relatório ({filteredEvents.length} eventos)
              </Button>
            </div>
          </div>

          {/* PAINEL DE PREVIEW */}
          <div className={`w-full lg:w-3/5 flex flex-col ${showPreview ? "flex" : "hidden lg:flex"}`}>
            {generatedReport ? (
              <>
                <div className="flex-1 overflow-hidden flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4 lg:p-6">
                    <div className="bg-white border rounded-lg p-4 h-full">
                      <pre className="text-sm whitespace-pre-wrap font-mono text-gray-800 leading-relaxed h-full overflow-y-auto">
                        {generatedReport}
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="p-4 lg:p-6 border-t flex-shrink-0">
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={handleCopy} className="flex-1 bg-transparent">
                      {copied ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copiar Texto
                        </>
                      )}
                    </Button>
                    <Button variant="outline" onClick={handleDownload} className="flex-1 bg-transparent">
                      <Download className="h-4 w-4 mr-2" />
                      Baixar Arquivo
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center p-8">
                <div>
                  <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum relatório gerado</h3>
                  <p className="text-muted-foreground">
                    Configure as opções ao lado e clique em "Gerar Relatório" para ver o preview aqui.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
