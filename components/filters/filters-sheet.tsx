"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { CalendarEvent, CalendarFilters } from "@/lib/types"
import { formatDate, debounce } from "@/lib/utils"
import { Filter, Search, MapPin, CalendarIcon, X, RotateCcw, Check, ChevronDown, Clock } from "lucide-react"

interface FiltersSheetProps {
  events: CalendarEvent[]
  filters: CalendarFilters
  onFiltersChange: (filters: Partial<CalendarFilters>) => void
  children: React.ReactNode
}

interface AuditoriumOption {
  name: string
  count: number
  color: string
}

interface StatusOption {
  value: "all" | "confirmed" | "tentative" | "cancelled"
  label: string
  count: number
}

export function FiltersSheet({ events, filters, onFiltersChange, children }: FiltersSheetProps) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState(filters.searchTerm)
  const [selectedAuditoriums, setSelectedAuditoriums] = useState<string[]>(
    filters.auditorium === "todos" ? [] : [filters.auditorium],
  )
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: undefined,
    to: undefined,
  })
  const [showAllDay, setShowAllDay] = useState<boolean | null>(null)

  // Debounced search
  const debouncedSearch = debounce((term: string) => {
    onFiltersChange({ searchTerm: term })
  }, 300)

  useEffect(() => {
    debouncedSearch(searchTerm)
  }, [searchTerm, debouncedSearch])

  // Calcular opções de auditórios
  const auditoriumOptions: AuditoriumOption[] = (() => {
    const auditoriumMap = new Map<string, { count: number; color: string }>()

    events.forEach((event) => {
      const auditorium = event.auditorium || "Não especificado"
      if (!auditoriumMap.has(auditorium)) {
        auditoriumMap.set(auditorium, { count: 0, color: event.color })
      }
      auditoriumMap.get(auditorium)!.count++
    })

    return Array.from(auditoriumMap.entries())
      .map(([name, data]) => ({
        name,
        count: data.count,
        color: data.color,
      }))
      .sort((a, b) => b.count - a.count)
  })()

  // Calcular opções de status
  const statusOptions: StatusOption[] = [
    {
      value: "all",
      label: "Todos os Status",
      count: events.length,
    },
    {
      value: "confirmed",
      label: "Confirmados",
      count: events.filter((e) => e.status === "confirmed").length,
    },
    {
      value: "tentative",
      label: "Tentativos",
      count: events.filter((e) => e.status === "tentative").length,
    },
    {
      value: "cancelled",
      label: "Cancelados",
      count: events.filter((e) => e.status === "cancelled").length,
    },
  ].filter((option) => option.count > 0)

  // Contar filtros ativos
  const activeFiltersCount = (() => {
    let count = 0
    if (filters.searchTerm) count++
    if (filters.auditorium !== "todos") count++
    if (selectedStatus !== "all") count++
    if (dateRange.from || dateRange.to) count++
    if (showAllDay !== null) count++
    return count
  })()

  const handleAuditoriumToggle = (auditorium: string) => {
    const newSelected = selectedAuditoriums.includes(auditorium)
      ? selectedAuditoriums.filter((a) => a !== auditorium)
      : [...selectedAuditoriums, auditorium]

    setSelectedAuditoriums(newSelected)

    // Aplicar filtro
    if (newSelected.length === 0) {
      onFiltersChange({ auditorium: "todos" })
    } else if (newSelected.length === 1) {
      onFiltersChange({ auditorium: newSelected[0] })
    } else {
      // Para múltiplos auditórios, usar o primeiro por enquanto
      // TODO: Implementar filtro múltiplo no hook
      onFiltersChange({ auditorium: newSelected[0] })
    }
  }

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status)
    // TODO: Implementar filtro por status no hook
  }

  const handleDateRangeChange = (range: { from?: Date; to?: Date }) => {
    setDateRange(range)
    if (range.from && range.to) {
      onFiltersChange({
        dateRange: {
          start: range.from,
          end: range.to,
        },
      })
    }
  }

  const handleClearFilters = () => {
    setSearchTerm("")
    setSelectedAuditoriums([])
    setSelectedStatus("all")
    setDateRange({ from: undefined, to: undefined })
    setShowAllDay(null)

    onFiltersChange({
      searchTerm: "",
      auditorium: "todos",
      dateRange: {
        start: new Date(),
        end: new Date(),
      },
    })
  }

  const handleApplyFilters = () => {
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-96 p-0">
        <SheetHeader className="p-6 pb-4 border-b">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFiltersCount}
                </Badge>
              )}
            </SheetTitle>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters} className="h-8 px-2">
                <RotateCcw className="h-4 w-4 mr-1" />
                Limpar
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 px-6 overflow-y-auto max-h-[60vh]">
          <div className="space-y-6 py-6">
            {/* Busca */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <Search className="h-4 w-4" />
                Buscar Eventos
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Título, descrição ou local..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
                {searchTerm && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
              {searchTerm && (
                <p className="text-xs text-muted-foreground">
                  Buscando por: <span className="font-medium">"{searchTerm}"</span>
                </p>
              )}
            </div>

            <Separator />

            {/* Auditórios */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="h-4 w-4" />
                Auditórios
                {selectedAuditoriums.length > 0 && <Badge variant="secondary">{selectedAuditoriums.length}</Badge>}
              </Label>
              <div className="space-y-2">
                {auditoriumOptions.map((auditorium) => {
                  const isSelected = selectedAuditoriums.includes(auditorium.name)
                  return (
                    <div
                      key={auditorium.name}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                        isSelected ? "bg-primary/5 border-primary/20" : "hover:bg-gray-50"
                      }`}
                      onClick={() => handleAuditoriumToggle(auditorium.name)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: auditorium.color }} />
                        <div>
                          <div className="font-medium text-sm">{auditorium.name}</div>
                          <div className="text-xs text-muted-foreground">{auditorium.count} eventos</div>
                        </div>
                      </div>
                      {isSelected && <Check className="h-4 w-4 text-primary" />}
                    </div>
                  )
                })}
              </div>
            </div>

            <Separator />

            {/* Período */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <CalendarIcon className="h-4 w-4" />
                Período
              </Label>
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
                    onSelect={handleDateRangeChange}
                    numberOfMonths={1}
                  />
                </PopoverContent>
              </Popover>
              {(dateRange.from || dateRange.to) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDateRangeChange({ from: undefined, to: undefined })}
                  className="w-full"
                >
                  <X className="h-4 w-4 mr-2" />
                  Limpar período
                </Button>
              )}
            </div>

            <Separator />

            {/* Status */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <Check className="h-4 w-4" />
                Status do Evento
              </Label>
              <div className="space-y-2">
                {statusOptions.map((status) => {
                  const isSelected = selectedStatus === status.value
                  return (
                    <div
                      key={status.value}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                        isSelected ? "bg-primary/5 border-primary/20" : "hover:bg-gray-50"
                      }`}
                      onClick={() => handleStatusChange(status.value)}
                    >
                      <div>
                        <div className="font-medium text-sm">{status.label}</div>
                        <div className="text-xs text-muted-foreground">{status.count} eventos</div>
                      </div>
                      {isSelected && <Check className="h-4 w-4 text-primary" />}
                    </div>
                  )
                })}
              </div>
            </div>

            <Separator />

            {/* Tipo de evento */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="h-4 w-4" />
                Tipo de Evento
              </Label>
              <div className="space-y-2">
                <div
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                    showAllDay === null ? "bg-primary/5 border-primary/20" : "hover:bg-gray-50"
                  }`}
                  onClick={() => setShowAllDay(null)}
                >
                  <div>
                    <div className="font-medium text-sm">Todos os tipos</div>
                    <div className="text-xs text-muted-foreground">{events.length} eventos</div>
                  </div>
                  {showAllDay === null && <Check className="h-4 w-4 text-primary" />}
                </div>
                <div
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                    showAllDay === true ? "bg-primary/5 border-primary/20" : "hover:bg-gray-50"
                  }`}
                  onClick={() => setShowAllDay(true)}
                >
                  <div>
                    <div className="font-medium text-sm">Dia inteiro</div>
                    <div className="text-xs text-muted-foreground">
                      {events.filter((e) => e.isAllDay).length} eventos
                    </div>
                  </div>
                  {showAllDay === true && <Check className="h-4 w-4 text-primary" />}
                </div>
                <div
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                    showAllDay === false ? "bg-primary/5 border-primary/20" : "hover:bg-gray-50"
                  }`}
                  onClick={() => setShowAllDay(false)}
                >
                  <div>
                    <div className="font-medium text-sm">Com horário</div>
                    <div className="text-xs text-muted-foreground">
                      {events.filter((e) => !e.isAllDay).length} eventos
                    </div>
                  </div>
                  {showAllDay === false && <Check className="h-4 w-4 text-primary" />}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer com ações */}
        <div className="border-t p-6">
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleClearFilters} className="flex-1 bg-transparent">
              <RotateCcw className="h-4 w-4 mr-2" />
              Limpar
            </Button>
            <Button onClick={handleApplyFilters} className="flex-1">
              <Check className="h-4 w-4 mr-2" />
              Aplicar
            </Button>
          </div>
          {activeFiltersCount > 0 && (
            <p className="text-xs text-muted-foreground text-center mt-2">
              {activeFiltersCount} filtro{activeFiltersCount !== 1 ? "s" : ""} ativo
              {activeFiltersCount !== 1 ? "s" : ""}
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
