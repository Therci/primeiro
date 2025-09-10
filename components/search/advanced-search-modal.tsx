"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { CalendarEvent } from "@/lib/types"
import { formatDate, formatTime, debounce } from "@/lib/utils"
import { Search, X, CalendarIcon, MapPin, History, Star, ChevronDown, RotateCcw, Save, Trash2, Eye } from "lucide-react"

interface AdvancedSearchModalProps {
  events: CalendarEvent[]
  onResultsChange: (results: CalendarEvent[]) => void
  children: React.ReactNode
}

interface SearchFilters {
  query: string
  auditoriums: string[]
  dateRange: { from?: Date; to?: Date }
  timeRange: { start?: string; end?: string }
  eventType: "all" | "allDay" | "timed"
  status: "all" | "confirmed" | "tentative" | "cancelled"
}

interface SavedSearch {
  id: string
  name: string
  filters: SearchFilters
  createdAt: Date
  resultsCount: number
}

interface SearchSuggestion {
  type: "event" | "auditorium" | "time" | "date"
  value: string
  label: string
  count?: number
}

export function AdvancedSearchModal({ events, onResultsChange, children }: AdvancedSearchModalProps) {
  const [open, setOpen] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    auditoriums: [],
    dateRange: { from: undefined, to: undefined },
    timeRange: { start: undefined, end: undefined },
    eventType: "all",
    status: "all",
  })

  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [saveSearchName, setSaveSearchName] = useState("")
  const [showSaveDialog, setShowSaveDialog] = useState(false)

  // Carregar dados salvos do localStorage
  useEffect(() => {
    try {
      const history = localStorage.getItem("search-history")
      const saved = localStorage.getItem("saved-searches")

      if (history) setSearchHistory(JSON.parse(history))
      if (saved) {
        const parsedSaved = JSON.parse(saved).map((s: any) => ({
          ...s,
          createdAt: new Date(s.createdAt),
        }))
        setSavedSearches(parsedSaved)
      }
    } catch (error) {
      console.error("Erro ao carregar dados salvos:", error)
    }
  }, [])

  // Salvar histórico no localStorage
  const saveToHistory = (query: string) => {
    if (!query.trim()) return

    const newHistory = [query, ...searchHistory.filter((h) => h !== query)].slice(0, 10)
    setSearchHistory(newHistory)
    localStorage.setItem("search-history", JSON.stringify(newHistory))
  }

  // Gerar sugestões baseadas nos eventos
  const suggestions = useMemo<SearchSuggestion[]>(() => {
    if (!filters.query || filters.query.length < 2) return []

    const query = filters.query.toLowerCase()
    const suggestions: SearchSuggestion[] = []

    // Sugestões de eventos
    const eventTitles = new Set<string>()
    events.forEach((event) => {
      if (event.title.toLowerCase().includes(query) && !eventTitles.has(event.title)) {
        eventTitles.add(event.title)
        suggestions.push({
          type: "event",
          value: event.title,
          label: event.title,
        })
      }
    })

    // Sugestões de auditórios
    const auditoriums = new Map<string, number>()
    events.forEach((event) => {
      const auditorium = event.auditorium || "Não especificado"
      if (auditorium.toLowerCase().includes(query)) {
        auditoriums.set(auditorium, (auditoriums.get(auditorium) || 0) + 1)
      }
    })

    auditoriums.forEach((count, auditorium) => {
      suggestions.push({
        type: "auditorium",
        value: auditorium,
        label: `${auditorium} (${count} eventos)`,
        count,
      })
    })

    return suggestions.slice(0, 8)
  }, [events, filters.query])

  // Filtrar eventos baseado nos critérios
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      // Filtro por texto
      if (filters.query) {
        const query = filters.query.toLowerCase()
        const searchableText = [
          event.title,
          event.description || "",
          event.location || "",
          event.auditorium || "",
          event.creator || "",
        ]
          .join(" ")
          .toLowerCase()

        if (!searchableText.includes(query)) return false
      }

      // Filtro por auditórios
      if (filters.auditoriums.length > 0) {
        if (!filters.auditoriums.includes(event.auditorium || "Não especificado")) return false
      }

      // Filtro por período
      if (filters.dateRange.from && filters.dateRange.to) {
        const eventStart = new Date(event.startTime)
        const rangeStart = new Date(filters.dateRange.from)
        const rangeEnd = new Date(filters.dateRange.to)

        if (eventStart < rangeStart || eventStart > rangeEnd) return false
      }

      // Filtro por horário
      if (filters.timeRange.start && filters.timeRange.end && !event.isAllDay) {
        const eventHour = event.startTime.getHours()
        const eventMinute = event.startTime.getMinutes()
        const eventTime = eventHour * 60 + eventMinute

        const [startHour, startMinute] = filters.timeRange.start.split(":").map(Number)
        const [endHour, endMinute] = filters.timeRange.end.split(":").map(Number)
        const startTime = startHour * 60 + startMinute
        const endTime = endHour * 60 + endMinute

        if (eventTime < startTime || eventTime > endTime) return false
      }

      // Filtro por tipo de evento
      if (filters.eventType !== "all") {
        if (filters.eventType === "allDay" && !event.isAllDay) return false
        if (filters.eventType === "timed" && event.isAllDay) return false
      }

      // Filtro por status
      if (filters.status !== "all") {
        if (event.status !== filters.status) return false
      }

      return true
    })
  }, [events, filters])

  // Aplicar busca com debounce
  const debouncedSearch = debounce(() => {
    onResultsChange(filteredEvents)
    if (filters.query) saveToHistory(filters.query)
  }, 300)

  useEffect(() => {
    debouncedSearch()
  }, [filteredEvents, debouncedSearch])

  // Opções de auditórios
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

  const handleSaveSearch = () => {
    if (!saveSearchName.trim()) return

    const newSearch: SavedSearch = {
      id: Date.now().toString(),
      name: saveSearchName,
      filters: { ...filters },
      createdAt: new Date(),
      resultsCount: filteredEvents.length,
    }

    const updated = [newSearch, ...savedSearches].slice(0, 10)
    setSavedSearches(updated)
    localStorage.setItem("saved-searches", JSON.stringify(updated))

    setSaveSearchName("")
    setShowSaveDialog(false)
  }

  const handleLoadSavedSearch = (savedSearch: SavedSearch) => {
    setFilters(savedSearch.filters)
    setShowSuggestions(false)
  }

  const handleDeleteSavedSearch = (id: string) => {
    const updated = savedSearches.filter((s) => s.id !== id)
    setSavedSearches(updated)
    localStorage.setItem("saved-searches", JSON.stringify(updated))
  }

  const handleClearFilters = () => {
    setFilters({
      query: "",
      auditoriums: [],
      dateRange: { from: undefined, to: undefined },
      timeRange: { start: undefined, end: undefined },
      eventType: "all",
      status: "all",
    })
  }

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.type === "auditorium") {
      setFilters((prev) => ({
        ...prev,
        auditoriums: [...prev.auditoriums, suggestion.value],
      }))
    } else {
      setFilters((prev) => ({ ...prev, query: suggestion.value }))
    }
    setShowSuggestions(false)
  }

  const activeFiltersCount = [
    filters.query,
    filters.auditoriums.length > 0,
    filters.dateRange.from || filters.dateRange.to,
    filters.timeRange.start || filters.timeRange.end,
    filters.eventType !== "all",
    filters.status !== "all",
  ].filter(Boolean).length

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="w-[95vw] max-w-4xl h-[90vh] p-0 gap-0 flex flex-col">
        <DialogHeader className="p-4 lg:p-6 pb-3 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Busca Avançada
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFiltersCount} filtro{activeFiltersCount !== 1 ? "s" : ""}
                </Badge>
              )}
            </DialogTitle>
            <button
              onClick={() => setOpen(false)}
              className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none w-6 h-6 flex items-center justify-center"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex">
          {/* Painel de filtros */}
          <div className="w-full lg:w-1/2 border-r flex flex-col">
            <ScrollArea className="flex-1 p-4 lg:p-6">
              <div className="space-y-6">
                {/* Busca por texto */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Busca por Texto</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Título, descrição, local, organizador..."
                      value={filters.query}
                      onChange={(e) => {
                        setFilters((prev) => ({ ...prev, query: e.target.value }))
                        setShowSuggestions(true)
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      className="pl-10"
                    />
                    {filters.query && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>

                  {/* Sugestões */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="border rounded-lg bg-white shadow-lg max-h-48 overflow-y-auto">
                      {suggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 flex items-center gap-2"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          {suggestion.type === "event" && <CalendarIcon className="h-4 w-4 text-blue-500" />}
                          {suggestion.type === "auditorium" && <MapPin className="h-4 w-4 text-green-500" />}
                          <span className="text-sm">{suggestion.label}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Histórico de buscas */}
                  {searchHistory.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground flex items-center gap-1">
                        <History className="h-3 w-3" />
                        Buscas Recentes
                      </Label>
                      <div className="flex flex-wrap gap-1">
                        {searchHistory.slice(0, 5).map((query, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="cursor-pointer hover:bg-gray-100 text-xs"
                            onClick={() => setFilters((prev) => ({ ...prev, query }))}
                          >
                            {query}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Auditórios */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Auditórios</Label>
                  <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                    {auditoriumOptions.map((auditorium) => {
                      const isSelected = filters.auditoriums.includes(auditorium.name)
                      return (
                        <div
                          key={auditorium.name}
                          className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-colors ${
                            isSelected ? "bg-primary/10 border-primary/20" : "hover:bg-gray-50"
                          }`}
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              auditoriums: isSelected
                                ? prev.auditoriums.filter((a) => a !== auditorium.name)
                                : [...prev.auditoriums, auditorium.name],
                            }))
                          }
                        >
                          <span className="text-sm font-medium">{auditorium.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{auditorium.count}</span>
                            {isSelected && <X className="h-3 w-3 text-primary" />}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <Separator />

                {/* Período */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Período</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.dateRange.from ? (
                          filters.dateRange.to ? (
                            <>
                              {formatDate(filters.dateRange.from)} - {formatDate(filters.dateRange.to)}
                            </>
                          ) : (
                            formatDate(filters.dateRange.from)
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
                        defaultMonth={filters.dateRange.from}
                        selected={filters.dateRange}
                        onSelect={(range) =>
                          setFilters((prev) => ({
                            ...prev,
                            dateRange: range || { from: undefined, to: undefined },
                          }))
                        }
                        numberOfMonths={1}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <Separator />

                {/* Horário */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Faixa de Horário</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Início</Label>
                      <Input
                        type="time"
                        value={filters.timeRange.start || ""}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            timeRange: { ...prev.timeRange, start: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Fim</Label>
                      <Input
                        type="time"
                        value={filters.timeRange.end || ""}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            timeRange: { ...prev.timeRange, end: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Tipo de evento */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Tipo de Evento</Label>
                  <div className="space-y-2">
                    {[
                      { value: "all", label: "Todos os tipos" },
                      { value: "timed", label: "Com horário específico" },
                      { value: "allDay", label: "Dia inteiro" },
                    ].map((option) => (
                      <div
                        key={option.value}
                        className={`flex items-center p-2 rounded border cursor-pointer transition-colors ${
                          filters.eventType === option.value ? "bg-primary/10 border-primary/20" : "hover:bg-gray-50"
                        }`}
                        onClick={() => setFilters((prev) => ({ ...prev, eventType: option.value as any }))}
                      >
                        <span className="text-sm">{option.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Buscas salvas */}
                {savedSearches.length > 0 && (
                  <>
                    <Separator />
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Buscas Salvas
                      </Label>
                      <div className="space-y-2">
                        {savedSearches.map((savedSearch) => (
                          <div
                            key={savedSearch.id}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded border"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium truncate">{savedSearch.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {savedSearch.resultsCount} resultados • {formatDate(savedSearch.createdAt)}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleLoadSavedSearch(savedSearch)}
                                className="h-7 w-7 p-0"
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteSavedSearch(savedSearch.id)}
                                className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </ScrollArea>

            {/* Ações */}
            <div className="p-4 border-t flex gap-2">
              <Button variant="outline" onClick={handleClearFilters} className="flex-1 bg-transparent">
                <RotateCcw className="h-4 w-4 mr-2" />
                Limpar
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowSaveDialog(true)}
                className="flex-1 bg-transparent"
                disabled={activeFiltersCount === 0}
              >
                <Save className="h-4 w-4 mr-2" />
                Salvar
              </Button>
            </div>
          </div>

          {/* Painel de resultados */}
          <div className="hidden lg:flex lg:w-1/2 flex-col">
            <div className="p-4 border-b">
              <h3 className="font-semibold">
                Resultados ({filteredEvents.length} evento{filteredEvents.length !== 1 ? "s" : ""})
              </h3>
            </div>
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-3">
                {filteredEvents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum evento encontrado</p>
                    <p className="text-sm">Tente ajustar os filtros de busca</p>
                  </div>
                ) : (
                  filteredEvents.slice(0, 50).map((event) => (
                    <div key={event.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm truncate">{event.title}</h4>
                          <div className="text-xs text-muted-foreground mt-1 space-y-1">
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="h-3 w-3" />
                              <span>{formatDate(event.startTime)}</span>
                              {!event.isAllDay && <span>• {formatTime(event.startTime)}</span>}
                            </div>
                            {event.auditorium && (
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                <span>{event.auditorium}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: event.color }} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* Dialog para salvar busca */}
        {showSaveDialog && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="font-semibold mb-4">Salvar Busca</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm">Nome da busca</Label>
                  <Input
                    value={saveSearchName}
                    onChange={(e) => setSaveSearchName(e.target.value)}
                    placeholder="Ex: Eventos da próxima semana"
                    className="mt-1"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowSaveDialog(false)} className="flex-1 bg-transparent">
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveSearch} className="flex-1" disabled={!saveSearchName.trim()}>
                    Salvar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
