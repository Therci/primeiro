"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { CalendarEvent } from "@/lib/types"
import { StatisticsView } from "@/components/stats/statistics-view"
import { BarChart3 } from "lucide-react"

interface StatisticsModalProps {
  events: CalendarEvent[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function StatisticsModal({ events, open, onOpenChange }: StatisticsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-sm lg:max-w-4xl max-h-[90vh] lg:h-[85vh] lg:max-h-[85vh] p-0 gap-0 flex flex-col">
        {/* Header */}
        <DialogHeader className="p-3 lg:p-6 pb-2 lg:pb-3 border-b flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base lg:text-lg">
            <BarChart3 className="h-4 w-4 lg:h-5 lg:w-5" />
            Estatísticas
          </DialogTitle>
        </DialogHeader>

        {/* Conteúdo scrollável */}
        <div className="flex-1 overflow-y-auto p-3 lg:p-6">
          <StatisticsView events={events} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
