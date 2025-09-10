"use client"

import { useState, useEffect } from "react"
import { MobileHeader } from "@/components/layout/mobile-header"
import { NavigationTabs, type TabType } from "@/components/layout/navigation-tabs"
import { StatisticsCards } from "@/components/dashboard/statistics-cards"
import { PeriodNavigation } from "@/components/dashboard/period-navigation"
import { CalendarView } from "@/components/calendar/calendar-view"
import { UpcomingEventsView } from "@/components/upcoming/upcoming-events-view"
import { StatisticsView } from "@/components/stats/statistics-view"
import { EventDetailsModal } from "@/components/modals/event-details-modal"
import { PWAManager } from "@/components/pwa/pwa-manager"
import { OfflineIndicator } from "@/components/layout/offline-indicator"
import { ErrorBoundary } from "@/components/error-boundary"
import { useCalendarEvents } from "@/hooks/use-calendar-events"
import type { CalendarEvent } from "@/lib/types"
import { PWADebug } from "@/components/pwa/pwa-debug"

export default function HomePage() {
  const [isClient, setIsClient] = useState(false)

  // Garantir que estamos no cliente antes de renderizar componentes complexos
  useEffect(() => {
    setIsClient(true)

    // Registrar Service Worker com logs detalhados
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("✅ Service Worker registrado:", registration.scope)

          // Verificar atualizações
          registration.addEventListener("updatefound", () => {
            console.log("🔄 Nova versão do Service Worker encontrada")
          })
        })
        .catch((error) => {
          console.error("❌ Falha ao registrar Service Worker:", error)
        })

      // Listener para quando o SW está pronto
      navigator.serviceWorker.ready.then((registration) => {
        console.log("🚀 Service Worker pronto:", registration)
      })
    }

    // Debug: Verificar critérios PWA
    console.log("🔍 Verificando critérios PWA:")
    console.log("- HTTPS:", location.protocol === "https:" || location.hostname === "localhost")
    console.log("- Service Worker:", "serviceWorker" in navigator)
    console.log("- Manifest:", document.querySelector('link[rel="manifest"]'))
    console.log("- Ícones:", document.querySelectorAll('link[rel*="icon"]').length)
  }, [])

  const {
    events,
    filteredEvents,
    stats,
    loading,
    error,
    currentDate,
    viewMode,
    filters,
    setViewMode,
    setFilters,
    navigatePeriod,
    refreshEvents,
  } = useCalendarEvents()

  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<TabType>("calendar")
  const [searchResults, setSearchResults] = useState<CalendarEvent[] | null>(null)

  // Verificar parâmetros da URL para deep linking
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search)
      const tab = urlParams.get("tab") as TabType
      const source = urlParams.get("source")

      if (tab && ["calendar", "upcoming", "stats"].includes(tab)) {
        setActiveTab(tab)
      }

      // Log para debug
      if (source) {
        console.log("🔗 App aberto via:", source)
      }
    }
  }, [])

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setModalOpen(true)
  }

  const handleDateClick = (date: Date) => {
    console.log("Data clicada:", date)
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setTimeout(() => setSelectedEvent(null), 200)
  }

  const handleSearchResults = (results: CalendarEvent[] | null) => {
    setSearchResults(results)
  }

  // Usar resultados da busca se disponível, senão usar eventos filtrados
  const displayEvents = searchResults || filteredEvents

  // Configurações da empresa
  const companyConfig = {
    logoSrc: process.env.NEXT_PUBLIC_COMPANY_LOGO || undefined,
    companyName: process.env.NEXT_PUBLIC_COMPANY_NAME || "Agenda Interna",
  }

  // Loading inicial
  if (!isClient) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando aplicação...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen">
        <MobileHeader title="Agenda Interna" {...companyConfig} />
        <main className="flex-1 p-4 flex items-center justify-center">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold mb-2">Erro ao carregar eventos</h2>
            <p className="text-muted-foreground mb-4 max-w-md">{error}</p>
            <button
              onClick={refreshEvents}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-50">
        <MobileHeader
          title="Agenda Interna"
          events={events}
          filters={filters}
          onFiltersChange={setFilters}
          onSearchResults={handleSearchResults}
          onEventClick={handleEventClick}
          {...companyConfig}
        />

        {/* Indicador de status offline/online */}
        <OfflineIndicator />

        <main className="px-4 lg:px-6 py-4 lg:py-6 space-y-4 lg:space-y-6 max-w-7xl mx-auto w-full pb-16">
          {/* Indicador de busca ativa */}
          {searchResults && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-blue-800">
                  Mostrando {searchResults.length} resultado{searchResults.length !== 1 ? "s" : ""} da busca
                </span>
              </div>
              <button
                onClick={() => setSearchResults(null)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Limpar busca
              </button>
            </div>
          )}

          {/* Estatísticas */}
          <ErrorBoundary fallback={<div className="h-24 bg-white rounded-lg border animate-pulse" />}>
            <StatisticsCards stats={stats} loading={loading} />
          </ErrorBoundary>

          {/* Navegação por abas */}
          <ErrorBoundary fallback={<div className="h-16 bg-white rounded-lg border animate-pulse" />}>
            <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} events={events} />
          </ErrorBoundary>

          {/* Conteúdo baseado na aba ativa */}
          <div className="w-full">
            <ErrorBoundary>
              {activeTab === "calendar" && (
                <div className="space-y-4 lg:space-y-6">
                  <ErrorBoundary fallback={<div className="h-20 bg-white rounded-lg border animate-pulse" />}>
                    <PeriodNavigation
                      currentDate={currentDate}
                      viewMode={viewMode}
                      onNavigate={navigatePeriod}
                      onViewModeChange={setViewMode}
                      loading={loading}
                    />
                  </ErrorBoundary>

                  <ErrorBoundary fallback={<div className="h-96 bg-white rounded-lg border animate-pulse" />}>
                    <CalendarView
                      events={displayEvents}
                      currentDate={currentDate}
                      viewMode={viewMode}
                      loading={loading}
                      onEventClick={handleEventClick}
                      onDateClick={handleDateClick}
                    />
                  </ErrorBoundary>
                </div>
              )}

              {activeTab === "upcoming" && (
                <ErrorBoundary fallback={<div className="h-96 bg-white rounded-lg border animate-pulse" />}>
                  <UpcomingEventsView events={displayEvents} loading={loading} onEventClick={handleEventClick} />
                </ErrorBoundary>
              )}

              {activeTab === "stats" && (
                <ErrorBoundary fallback={<div className="h-96 bg-white rounded-lg border animate-pulse" />}>
                  <StatisticsView events={displayEvents} loading={loading} />
                </ErrorBoundary>
              )}
            </ErrorBoundary>
          </div>
        </main>

        <ErrorBoundary>
          <EventDetailsModal event={selectedEvent} open={modalOpen} onOpenChange={handleModalClose} />
        </ErrorBoundary>

        {/* PWA Manager - Gerencia instalação inteligente */}
        <PWAManager iconUrl={companyConfig.logoSrc} />

        {/* PWA Debug - apenas em desenvolvimento */}
        <PWADebug />
      </div>
    </ErrorBoundary>
  )
}
