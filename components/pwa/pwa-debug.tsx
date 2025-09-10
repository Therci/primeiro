"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Download, Trash2 } from "lucide-react"

export function PWADebug() {
  const [showDebug, setShowDebug] = useState(false)

  // Só mostrar em desenvolvimento ou localhost
  if (
    typeof window !== "undefined" &&
    !window.location.hostname.includes("localhost") &&
    !window.location.hostname.includes("127.0.0.1") &&
    process.env.NODE_ENV === "production"
  ) {
    return null
  }

  const clearPWAData = () => {
    localStorage.removeItem("pwa-prompt-dismissed")
    localStorage.removeItem("pwa-prompt-dismissed-ios")
    console.log("🗑️ Dados PWA limpos - prompt deve aparecer novamente")
    alert("✅ Cache PWA limpo! Recarregue a página para ver o prompt novamente.")
  }

  const forcePWAPrompt = () => {
    // Simular evento para teste
    window.dispatchEvent(new Event("beforeinstallprompt"))
    console.log("🚀 Forçando prompt PWA...")
  }

  if (!showDebug) {
    return null
  }

  return (
    <div className="fixed bottom-20 right-4 z-40 w-64">
      <Card className="shadow-lg border-2 border-blue-200">
        <CardContent className="p-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">PWA Debug</h3>
            <Button variant="ghost" size="sm" onClick={() => setShowDebug(false)} className="h-6 w-6 p-0">
              ×
            </Button>
          </div>

          <div className="space-y-2">
            <Button variant="outline" size="sm" onClick={clearPWAData} className="w-full text-xs bg-transparent">
              <Trash2 className="h-3 w-3 mr-1" />
              Limpar Cache PWA
            </Button>

            <Button variant="outline" size="sm" onClick={forcePWAPrompt} className="w-full text-xs bg-transparent">
              <Download className="h-3 w-3 mr-1" />
              Forçar Prompt
            </Button>

            <div className="text-xs text-muted-foreground mt-2 p-2 bg-gray-50 rounded">
              <div>
                UA:{" "}
                {navigator.userAgent.includes("Android")
                  ? "📱 Android"
                  : navigator.userAgent.includes("iPhone")
                    ? "📱 iOS"
                    : "💻 Desktop"}
              </div>
              <div>SW: {"serviceWorker" in navigator ? "✅" : "❌"}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
