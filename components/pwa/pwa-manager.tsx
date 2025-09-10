"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Download, X, Smartphone, Share, Plus } from "lucide-react"

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed"
    platform: string
  }>
  prompt(): Promise<void>
}

interface PWAManagerProps {
  iconUrl?: string
}

export function PWAManager({ iconUrl }: PWAManagerProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    // Detectar plataforma
    const userAgent = window.navigator.userAgent.toLowerCase()
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent)
    const isInStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true

    setIsIOS(isIOSDevice)
    setIsStandalone(isInStandaloneMode)
    setIsInstalled(isInStandaloneMode)

    // Registrar Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        })
        .catch(() => {
          // Silencioso - não mostrar erros de SW
        })
    }

    // Listener para beforeinstallprompt (Android/Chrome/Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)

      // Mostrar prompt após 2 segundos se não estiver instalado
      if (!isInStandaloneMode) {
        setTimeout(() => {
          setShowInstallPrompt(true)
        }, 2000)
      }
    }

    // Listener para quando o app é instalado
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setShowInstallPrompt(false)
      setDeferredPrompt(null)
      localStorage.removeItem("pwa-prompt-dismissed")
      localStorage.removeItem("pwa-prompt-dismissed-ios")
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleAppInstalled)

    // iOS: Mostrar instruções
    if (isIOSDevice && !isInStandaloneMode) {
      setTimeout(() => {
        const dismissed = localStorage.getItem("pwa-prompt-dismissed-ios")
        if (!dismissed || Date.now() - Number.parseInt(dismissed) > 2 * 24 * 60 * 60 * 1000) {
          setShowInstallPrompt(true)
        }
      }, 3000)
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      window.removeEventListener("appinstalled", handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice

        if (outcome === "accepted") {
          setIsInstalled(true)
        }

        setDeferredPrompt(null)
        setShowInstallPrompt(false)
      } catch (error) {
        // Em caso de erro, apenas fechar o prompt
        setShowInstallPrompt(false)
      }
    }
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
    const key = isIOS ? "pwa-prompt-dismissed-ios" : "pwa-prompt-dismissed"
    localStorage.setItem(key, Date.now().toString())
  }

  // Verificar se foi dispensado recentemente
  const wasRecentlyDismissed = () => {
    const key = isIOS ? "pwa-prompt-dismissed-ios" : "pwa-prompt-dismissed"
    const dismissedTime = localStorage.getItem(key)
    if (dismissedTime) {
      const daysSinceDismissed = (Date.now() - Number.parseInt(dismissedTime)) / (1000 * 60 * 60 * 24)
      return daysSinceDismissed < (isIOS ? 2 : 1)
    }
    return false
  }

  // Não mostrar se já está instalado, foi dispensado recentemente, ou não há prompt disponível
  if (isInstalled || !showInstallPrompt || wasRecentlyDismissed() || (!deferredPrompt && !isIOS)) {
    return null
  }

  // iOS: Instruções de instalação
  if (isIOS) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-50 lg:left-auto lg:right-4 lg:w-96">
        <Card className="shadow-xl border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                <Smartphone className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm mb-1 text-blue-900">Instalar na Tela Inicial</h3>
                <p className="text-xs text-blue-700 mb-3 leading-relaxed">
                  1. Toque em <Share className="inline h-3 w-3 mx-1" /> (compartilhar)
                  <br />
                  2. Selecione "Adicionar à Tela de Início" <Plus className="inline h-3 w-3 ml-1" />
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleDismiss}
                    variant="outline"
                    className="flex-1 h-8 bg-white/80 border-blue-200 text-blue-700 hover:bg-blue-50"
                  >
                    Entendi
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDismiss}
                    className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-100"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Android/Desktop: Botão de instalação nativo
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 lg:left-auto lg:right-4 lg:w-96">
      <Card className="shadow-xl border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 rounded-lg flex-shrink-0">
              <Download className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm mb-1 text-green-900">Instalar Agenda Interna</h3>
              <p className="text-xs text-green-700 mb-3 leading-relaxed">
                Clique para instalar o app na sua tela inicial
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleInstallClick}
                  className="flex-1 h-8 bg-green-600 hover:bg-green-700 text-white"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Instalar App
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
                  className="h-8 w-8 p-0 text-green-600 hover:bg-green-100"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
