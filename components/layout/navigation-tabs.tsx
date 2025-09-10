"use client"
import { Button } from "@/components/ui/button"
import { Calendar, List, BarChart3, FileText } from "lucide-react"
import { useState } from "react"
import { ReportsModal } from "@/components/reports/reports-modal"
import type { CalendarEvent } from "@/lib/types"

export type TabType = "calendar" | "upcoming" | "stats"

interface NavigationTabsProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
  events?: CalendarEvent[]
}

export function NavigationTabs({ activeTab, onTabChange, events = [] }: NavigationTabsProps) {
  const [reportsOpen, setReportsOpen] = useState(false)

  const tabs = [
    {
      id: "calendar" as TabType,
      label: "Calendário",
      icon: Calendar,
      shortLabel: "Cal",
    },
    {
      id: "upcoming" as TabType,
      label: "Próximos",
      icon: List,
      shortLabel: "Próx",
    },
    {
      id: "stats" as TabType,
      label: "Estatísticas",
      icon: BarChart3,
      shortLabel: "Stats",
    },
  ]

  return (
    <>
      <div className="bg-white rounded-lg border shadow-sm p-1">
        <div className="flex bg-gray-100 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <Button
                key={tab.id}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                onClick={() => onTabChange(tab.id)}
                className="flex-1 h-10 text-sm font-medium"
              >
                <Icon className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </Button>
            )
          })}

          {/* Botão de relatórios */}
          
        </div>
      </div>

      <ReportsModal events={events} open={reportsOpen} onOpenChange={setReportsOpen} />
    </>
  )
}
