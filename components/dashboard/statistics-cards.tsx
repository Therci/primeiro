"use client"

import { Calendar, Clock, MapPin, TrendingUp } from "lucide-react"
import type { CalendarStats } from "@/lib/types"

interface StatisticsCardsProps {
  stats: CalendarStats
  loading?: boolean
}

export function StatisticsCards({ stats, loading = false }: StatisticsCardsProps) {
  const cards = [
    {
      title: "Hoje",
      value: stats.todayEvents,
      icon: Calendar,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "Esta Semana",
      value: stats.weekEvents,
      icon: Clock,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Auditórios",
      value: stats.totalAuditoriums,
      icon: MapPin,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Próximos",
      value: stats.upcomingEvents,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div key={card.title} className="bg-white rounded-lg p-4 border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl lg:text-3xl font-bold text-gray-900">
                  {loading ? <div className="h-8 w-12 bg-gray-200 rounded animate-pulse" /> : card.value}
                </div>
                <div className="text-sm lg:text-base text-muted-foreground mt-1">{card.title}</div>
              </div>
              <div className={`p-2 lg:p-3 rounded-lg ${card.bgColor}`}>
                <Icon className={`h-4 w-4 lg:h-5 lg:w-5 ${card.color}`} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
