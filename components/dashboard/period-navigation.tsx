"use client"

import { ChevronLeft, ChevronRight, Calendar, Grid3X3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ViewMode } from "@/lib/types"
import { formatDate } from "@/lib/utils"

interface PeriodNavigationProps {
  currentDate: Date
  viewMode: ViewMode
  onNavigate: (direction: "prev" | "next") => void
  onViewModeChange: (mode: ViewMode) => void
  loading?: boolean
}

export function PeriodNavigation({
  currentDate,
  viewMode,
  onNavigate,
  onViewModeChange,
  loading = false,
}: PeriodNavigationProps) {
  const formatPeriodTitle = () => {
    if (viewMode === "week") {
      const weekStart = new Date(currentDate)
      weekStart.setDate(currentDate.getDate() - currentDate.getDay())
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 6)

      return `${formatDate(weekStart)} - ${formatDate(weekEnd)}`
    } else {
      return new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        year: "numeric",
      }).format(currentDate)
    }
  }

  return (
    <div className="bg-white rounded-lg p-4 lg:p-6 border shadow-sm">
      {/* Navegação de período */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("prev")}
          disabled={loading}
          className="h-9 w-9 p-0 hover:bg-gray-100"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sr-only">Período anterior</span>
        </Button>

        <h2 className="text-lg lg:text-xl font-semibold text-center px-2 capitalize">
          {loading ? <div className="h-6 w-48 bg-gray-200 rounded animate-pulse mx-auto" /> : formatPeriodTitle()}
        </h2>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("next")}
          disabled={loading}
          className="h-9 w-9 p-0 hover:bg-gray-100"
        >
          <ChevronRight className="h-4 w-4" />
          <span className="sr-only">Próximo período</span>
        </Button>
      </div>

      {/* Toggle de visualização */}
      <div className="flex bg-gray-100 rounded-lg p-1">
        <Button
          variant={viewMode === "week" ? "default" : "ghost"}
          size="sm"
          onClick={() => onViewModeChange("week")}
          disabled={loading}
          className="flex-1 h-9 text-sm font-medium"
        >
          <Calendar className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Semana</span>
          <span className="sm:hidden">Sem</span>
        </Button>
        <Button
          variant={viewMode === "month" ? "default" : "ghost"}
          size="sm"
          onClick={() => onViewModeChange("month")}
          disabled={loading}
          className="flex-1 h-9 text-sm font-medium"
        >
          <Grid3X3 className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Mês</span>
          <span className="sm:hidden">Mês</span>
        </Button>
      </div>
    </div>
  )
}
