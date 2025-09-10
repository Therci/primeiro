"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff } from "lucide-react"

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true)
  const [showIndicator, setShowIndicator] = useState(false)

  useEffect(() => {
    // Estado inicial
    setIsOnline(navigator.onLine)

    const handleOnline = () => {
      setIsOnline(true)
      setShowIndicator(true)
      // Esconder após 3 segundos quando voltar online
      setTimeout(() => setShowIndicator(false), 3000)
    }

    const handleOffline = () => {
      setIsOnline(false)
      setShowIndicator(true)
    }

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    // Mostrar indicador se já estiver offline
    if (!navigator.onLine) {
      setShowIndicator(true)
    }

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  if (!showIndicator) return null

  return (
    <div className="fixed top-16 left-4 right-4 z-50 flex justify-center lg:left-auto lg:right-4 lg:w-80">
      <Badge
        variant={isOnline ? "default" : "destructive"}
        className={`px-3 py-2 text-sm font-medium shadow-lg ${
          isOnline
            ? "bg-green-600 hover:bg-green-700 text-white"
            : "bg-red-600 hover:bg-red-700 text-white animate-pulse"
        }`}
      >
        {isOnline ? (
          <>
            <Wifi className="h-4 w-4 mr-2" />
            Conectado novamente
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 mr-2" />
            Modo Offline - Dados em cache
          </>
        )}
      </Badge>
    </div>
  )
}
