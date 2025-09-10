"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { CalendarEvent } from "@/lib/types"
import { formatDateTime, getEventDuration } from "@/lib/utils"
import {
  Calendar,
  Clock,
  MapPin,
  User,
  ExternalLink,
  Copy,
  Share2,
  CheckCircle,
  AlertCircle,
  XCircle,
  Info,
  X,
} from "lucide-react"

interface EventDetailsModalProps {
  event: CalendarEvent | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EventDetailsModal({ event, open, onOpenChange }: EventDetailsModalProps) {
  const [copied, setCopied] = useState(false)

  if (!event) return null

  const handleCopyLink = async () => {
    if (event.url) {
      try {
        await navigator.clipboard.writeText(event.url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (error) {
        console.error("Erro ao copiar link:", error)
      }
    }
  }

  const handleShare = async () => {
    if (navigator.share && event.url) {
      try {
        await navigator.share({
          title: event.title,
          text: `${event.title} - ${formatDateTime(event.startTime)}`,
          url: event.url,
        })
      } catch (error) {
        console.error("Erro ao compartilhar:", error)
      }
    } else {
      handleCopyLink()
    }
  }

  const getStatusIcon = () => {
    switch (event.status) {
      case "confirmed":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "tentative":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />
      case "cancelled":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <CheckCircle className="h-4 w-4 text-green-600" />
    }
  }

  const getStatusText = () => {
    switch (event.status) {
      case "confirmed":
        return "Confirmado"
      case "tentative":
        return "Tentativo"
      case "cancelled":
        return "Cancelado"
      default:
        return "Confirmado"
    }
  }

  const getStatusColor = () => {
    switch (event.status) {
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-200"
      case "tentative":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-green-100 text-green-800 border-green-200"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-[95vw] p-0 gap-0">
        {/* Header com cor do auditório */}
        <div className="h-1.5 w-full flex-shrink-0" style={{ backgroundColor: event.color }} aria-hidden="true" />

        <DialogHeader className="p-4 pb-2 border-b">
          <DialogTitle className="text-base font-bold text-gray-900 leading-tight pr-8">{event.title}</DialogTitle>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {getStatusIcon()}
            <Badge variant="outline" className={`text-xs ${getStatusColor()}`}>
              {getStatusText()}
            </Badge>
            {event.isAllDay && (
              <Badge variant="secondary" className="text-xs">
                Dia inteiro
              </Badge>
            )}
          </div>
          
        </DialogHeader>

        {/* Conteúdo scrollável */}
        <div className="flex-1 overflow-y-auto p-4 max-h-[60vh]">
          <div className="space-y-3">
            {/* Data e horário */}
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <div className="p-1.5 bg-blue-100 rounded-lg flex-shrink-0">
                <Calendar className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">Data e Horário</h3>
                <div className="text-xs text-gray-700 space-y-1">
                  <div className="font-medium">{formatDateTime(event.startTime)}</div>
                  {!event.isAllDay && (
                    <>
                      <div>até {formatDateTime(event.endTime)}</div>
                      <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full w-fit mt-1">
                        <Clock className="h-3 w-3" />
                        <span>{getEventDuration(event)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Local/Auditório */}
            {event.auditorium && event.auditorium !== "Não especificado" && (
              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                <div className="p-1.5 bg-orange-100 rounded-lg flex-shrink-0">
                  <MapPin className="h-4 w-4 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm">Local</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-700">{event.auditorium}</span>
                    <div
                      className="w-3 h-3 rounded-full border border-white shadow-sm flex-shrink-0"
                      style={{ backgroundColor: event.color }}
                      aria-hidden="true"
                    />
                  </div>
                  {event.location && event.location !== event.auditorium && (
                    <div className="text-xs text-gray-600 mt-1 bg-orange-100 px-2 py-1 rounded break-words">
                      {event.location}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Criador */}
            {event.creator && (
              <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                <div className="p-1.5 bg-purple-100 rounded-lg flex-shrink-0">
                  <User className="h-4 w-4 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm">Organizador</h3>
                  <div className="text-xs text-gray-700 bg-purple-100 px-2 py-1 rounded break-words">
                    {event.creator}
                  </div>
                </div>
              </div>
            )}

            {/* Descrição */}
            {event.description && (
              <>
                <Separator />
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="h-4 w-4 text-gray-600 flex-shrink-0" />
                    <h3 className="font-semibold text-gray-900 text-sm">Descrição</h3>
                  </div>
                  <div className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap bg-white p-2 rounded border break-words max-h-20 overflow-y-auto">
                    {event.description}
                  </div>
                </div>
              </>
            )}

            {/* Informações técnicas - Compactas */}
            <Separator />
            <div className="p-3 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2 text-sm">Informações</h3>
              <div className="space-y-2 text-xs">
                <div className="bg-white p-2 rounded border">
                  <span className="text-gray-600 block mb-1">Status:</span>
                  <Badge variant="outline" className={`text-xs ${getStatusColor()}`}>
                    {getStatusText()}
                  </Badge>
                </div>
                <div className="bg-white p-2 rounded border">
                  <span className="text-gray-600 block mb-1">ID:</span>
                  <div className="font-mono text-xs bg-gray-100 p-1 rounded break-all">
                    {event.id.substring(0, 20)}...
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer com ações - Compacto */}
        <div className="p-3 border-t bg-white">
          <div className="flex flex-col gap-2">
            {event.url && (
              <>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyLink}
                    className="flex-1 bg-transparent text-xs h-8"
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Copiar
                      </>
                    )}
                  </Button>

                  {navigator.share && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleShare}
                      className="flex-1 bg-transparent text-xs h-8"
                    >
                      <Share2 className="h-3 w-3 mr-1" />
                      Compartilhar
                    </Button>
                  )}
                </div>

                <Button size="sm" onClick={() => window.open(event.url, "_blank")} className="w-full text-xs h-8">
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Ver no Google Calendar
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
