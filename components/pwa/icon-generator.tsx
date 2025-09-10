"use client"

import { useEffect, useState } from "react"

interface IconGeneratorProps {
  svgUrl: string
  onIconsGenerated?: (icons: string[]) => void
}

export function IconGenerator({ svgUrl, onIconsGenerated }: IconGeneratorProps) {
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)

  const generateIcons = async () => {
    if (!svgUrl) return

    setGenerating(true)
    setProgress(0)

    try {
      // Tamanhos necessários para PWA
      const sizes = [72, 96, 128, 144, 152, 192, 384, 512]
      const generatedIcons: string[] = []

      for (let i = 0; i < sizes.length; i++) {
        const size = sizes[i]
        setProgress(((i + 1) / sizes.length) * 100)

        // Criar canvas para renderizar o ícone
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")

        if (!ctx) continue

        canvas.width = size
        canvas.height = size

        // Carregar SVG
        const img = new Image()
        img.crossOrigin = "anonymous"

        await new Promise((resolve, reject) => {
          img.onload = () => {
            // Desenhar fundo (opcional)
            ctx.fillStyle = "#ffffff"
            ctx.fillRect(0, 0, size, size)

            // Desenhar SVG centralizado
            const padding = size * 0.1 // 10% de padding
            const drawSize = size - padding * 2
            ctx.drawImage(img, padding, padding, drawSize, drawSize)

            // Converter para PNG
            const dataUrl = canvas.toDataURL("image/png")
            generatedIcons.push(dataUrl)
            resolve(dataUrl)
          }

          img.onerror = reject
          img.src = svgUrl
        })

        // Pequena pausa para não travar a UI
        await new Promise((resolve) => setTimeout(resolve, 100))
      }

      onIconsGenerated?.(generatedIcons)
      console.log("✅ Ícones gerados com sucesso:", generatedIcons.length)
    } catch (error) {
      console.error("❌ Erro ao gerar ícones:", error)
    } finally {
      setGenerating(false)
      setProgress(0)
    }
  }

  useEffect(() => {
    if (svgUrl) {
      generateIcons()
    }
  }, [svgUrl])

  if (!generating) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
        <h3 className="font-semibold mb-4">Gerando Ícones PWA</h3>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-sm text-gray-600 text-center">{Math.round(progress)}% concluído</p>
      </div>
    </div>
  )
}
