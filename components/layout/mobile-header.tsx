"use client"

import { Calendar, BarChart3, Filter, FileText, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FiltersSheet } from "@/components/filters/filters-sheet"
import { ReportsModal } from "@/components/reports/reports-modal"
import { StatisticsModal } from "@/components/modals/statistics-modal"
import { SimpleSearchModal } from "@/components/search/simple-search-modal"
import { CompanyLogo } from "@/components/branding/company-logo"
import type { CalendarEvent, CalendarFilters } from "@/lib/types"
import { useState } from "react"

interface MobileHeaderProps {
  title: string
  events?: CalendarEvent[]
  filters?: CalendarFilters
  onFiltersChange?: (filters: Partial<CalendarFilters>) => void
  onSearchResults?: (results: CalendarEvent[] | null) => void
  onEventClick?: (event: CalendarEvent) => void
  logoSrc?: string
  companyName?: string
}

export function MobileHeader({
  title,
  events = [],
  filters,
  onFiltersChange,
  onSearchResults,
  onEventClick,
  logoSrc,
  companyName = "Agenda Interna",
}: MobileHeaderProps) {
  const [reportsOpen, setReportsOpen] = useState(false)
  const [statsOpen, setStatsOpen] = useState(false)

  // Contar filtros ativos
  const activeFiltersCount = (() => {
    if (!filters) return 0
    let count = 0
    if (filters.searchTerm) count++
    if (filters.auditorium !== "todos") count++
    return count
  })()

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 safe-area-inset">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            {logoSrc ? (
              <CompanyLogo src={logoSrc} alt={companyName} fallbackText={companyName} size="md" />
            ) : (
              <>
                <Calendar className="h-6 w-6 text-primary" />
                <h1 className="text-lg font-semibold text-gray-900 truncate">{title}</h1>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Busca Simples */}
            <SimpleSearchModal
              events={events}
              onResultsChange={onSearchResults || (() => {})}
              onEventClick={onEventClick}
            >
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                <Search className="h-4 w-4" />
                <span className="sr-only">Buscar Eventos</span>
              </Button>
            </SimpleSearchModal>

            <Button variant="ghost" size="sm" className="h-9 w-9 p-0" onClick={() => setStatsOpen(true)}>
              <BarChart3 className="h-4 w-4" />
              <span className="sr-only">Estatísticas</span>
            </Button>

            <Button variant="ghost" size="sm" className="h-9 w-9 p-0" onClick={() => setReportsOpen(true)}>
              <FileText className="h-4 w-4" />
              <span className="sr-only">Relatórios</span>
            </Button>

            {filters && onFiltersChange && (
              <FiltersSheet events={events} filters={filters} onFiltersChange={onFiltersChange}>
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0 relative">
                  <Filter className="h-4 w-4" />
                  {activeFiltersCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center"
                    >
                      {activeFiltersCount}
                    </Badge>
                  )}
                  <span className="sr-only">Filtros</span>
                </Button>
              </FiltersSheet>
            )}
          </div>
        </div>
      </header>

      <ReportsModal events={events} open={reportsOpen} onOpenChange={setReportsOpen} />
      <StatisticsModal events={events} open={statsOpen} onOpenChange={setStatsOpen} />
    </>
  )
}
