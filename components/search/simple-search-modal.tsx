"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { EventCard } from "@/components/calendar/event-card"
import type { CalendarEvent } from "@/lib/types"
import { formatDate, formatTime, debounce } from "@/lib/utils"
import { Search, X, CalendarIcon, MapPin } from "lucide-react"

interface SimpleSearchModalProps {
  events: CalendarEvent[]
  onResultsChange: (results: CalendarEvent[] | null) => void
  onEventClick?: (event: CalendarEvent) => void
  children: React.ReactNode
}

interface SearchSuggestion {
  event: CalendarEvent
  matchText: string
}

export function SimpleSearchModal({ events, onResultsChange, onEventClick, children }: SimpleSearchModalProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchResults, setSearchResults] = useState<CalendarEvent[]>([])

  // Gerar sugestões baseadas no título dos eventos
  const suggestions = useMemo<SearchSuggestion[]>(() => {
    if (!query || query.length < 2) return []

    const queryLower = query.toLowerCase()
    const uniqueTitles = new Map<string, CalendarEvent>()

    // Filtrar eventos únicos por título que contenham a busca
    events.forEach((event) => {
      const titleLower = event.title.toLowerCase()
      if (titleLower.includes(queryLower) && !uniqueTitles.has(event.title)) {
        uniqueTitles.set(event.title, event)
      }
    })

    return Array.from(uniqueTitles.values())
      .map((event) => ({
        event,
        matchText: event.title,
      }))
      .slice(0, 8) // Máximo 8 sugestões
  }, [events, query])

  // Buscar eventos por título
  const searchEvents = (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      setHasSearched(false)
      onResultsChange(null)
      return
    }

    const queryLower = searchQuery.toLowerCase()
    const results = events.filter((event) => event.title.toLowerCase().includes(queryLower))

    setSearchResults(results)
    setHasSearched(true)
    setShowSuggestions(false)
    onResultsChange(results)
  }

  // Debounced search para não fazer muitas buscas
  const debouncedSearch = debounce((searchQuery: string) => {
    // Não fazer busca automática, apenas quando clicar em OK ou sugestão
  }, 300)

  useEffect(() => {
    debouncedSearch(query)
  }, [query, debouncedSearch])

  const handleSearch = () => {
    searchEvents(query)
  }

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.matchText)
    searchEvents(suggestion.matchText)
  }

  const handleClearSearch = () => {
    setQuery("")
    setSearchResults([])
    setHasSearched(false)
    setShowSuggestions(false)
    onResultsChange(null)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const handleEventClick = (event: CalendarEvent) => {
    // Fechar modal de busca
    setOpen(false)

    // Chamar função de callback para abrir modal de detalhes
    if (onEventClick) {
      onEventClick(event)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="w-[95vw] max-w-2xl h-[85vh] max-h-[85vh] p-0 gap-0 flex flex-col">
        <DialogHeader className="p-4 lg:p-6 pb-3 border-b flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Buscar Eventos
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Campo de busca */}
          <div className="p-4 lg:p-6 border-b">
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Digite o nome do evento..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setShowSuggestions(true)
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyPress={handleKeyPress}
                  className="pl-10 pr-20 h-12 text-base"
                />
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                  {query && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setQuery("")
                        setShowSuggestions(false)
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                  <Button size="sm" onClick={handleSearch} disabled={!query.trim()} className="h-8 px-3">
                    OK
                  </Button>
                </div>
              </div>

              {/* Sugestões */}
              {showSuggestions && suggestions.length > 0 && !hasSearched && (
                <div className="border rounded-lg bg-white shadow-lg max-h-64 overflow-y-auto">
                  <div className="p-2 text-xs text-muted-foreground border-b bg-gray-50">Sugestões:</div>
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 flex items-center gap-3"
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      <CalendarIcon className="h-4 w-4 text-blue-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{suggestion.matchText}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                          <span>{formatDate(suggestion.event.startTime)}</span>
                          {!suggestion.event.isAllDay && <span>• {formatTime(suggestion.event.startTime)}</span>}
                          {suggestion.event.auditorium && (
                            <>
                              <span>•</span>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                <span>{suggestion.event.auditorium}</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: suggestion.event.color }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Resultados da busca */}
          {hasSearched && (
            <>
              <div className="p-4 lg:p-6 pb-3 border-b bg-blue-50 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="text-sm font-medium text-blue-800">
                      {searchResults.length} resultado{searchResults.length !== 1 ? "s" : ""} encontrado
                      {searchResults.length !== 1 ? "s" : ""} para "{query}"
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearSearch}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Limpar busca
                  </Button>
                </div>
              </div>

              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                  <div className="p-4 lg:p-6">
                    <div className="space-y-3">
                      {searchResults.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                          <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <h3 className="text-lg font-semibold mb-2">Nenhum evento encontrado</h3>
                          <p className="text-sm">
                            Não encontramos eventos com o nome "{query}".
                            <br />
                            Tente usar palavras-chave diferentes.
                          </p>
                        </div>
                      ) : (
                        searchResults.map((event) => (
                          <EventCard
                            key={event.id}
                            event={event}
                            onClick={() => handleEventClick(event)}
                            compact={false}
                          />
                        ))
                      )}
                    </div>
                  </div>
                </ScrollArea>
              </div>
            </>
          )}

          {/* Estado inicial (sem busca) */}
          {!hasSearched && !showSuggestions && (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center">
                <Search className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Buscar Eventos</h3>
                <p className="text-muted-foreground max-w-md">
                  Digite o nome do evento que você está procurando. Sugestões aparecerão conforme você digita.
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
