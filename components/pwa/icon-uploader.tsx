"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Upload, Download, ImageIcon } from "lucide-react"

interface IconUploaderProps {
  onIconsGenerated?: (icons: { [size: string]: string }) => void
}

export function IconUploader({ onIconsGenerated }: IconUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [generatedIcons, setGeneratedIcons] = useState<{ [size: string]: string }>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  const iconSizes = [72, 96, 128, 144, 152, 192, 384, 512]

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && (file.type === "image/png" || file.type === "image/svg+xml" || file.type === "image/jpeg")) {
      setSelectedFile(file)
    } else {
      alert("Por favor, selecione um arquivo PNG, SVG ou JPG")
    }
  }

  const generateIcons = async () => {
    if (!selectedFile) return

    setGenerating(true)
    setProgress(0)

    try {
      const icons: { [size: string]: string } = {}

      for (let i = 0; i < iconSizes.length; i++) {
        const size = iconSizes[i]
        setProgress(((i + 1) / iconSizes.length) * 100)

        // Criar canvas
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")
        if (!ctx) continue

        canvas.width = size
        canvas.height = size

        // Carregar imagem
        const img = new Image()
        const imageUrl = URL.createObjectURL(selectedFile)

        await new Promise((resolve, reject) => {
          img.onload = () => {
            // Fundo branco
            ctx.fillStyle = "#ffffff"
            ctx.fillRect(0, 0, size, size)

            // Calcular dimensões mantendo proporção
            const padding = size * 0.1
            const availableSize = size - padding * 2

            let drawWidth = availableSize
            let drawHeight = availableSize
            let offsetX = padding
            let offsetY = padding

            if (img.width !== img.height) {
              const aspectRatio = img.width / img.height
              if (aspectRatio > 1) {
                drawHeight = availableSize / aspectRatio
                offsetY = (size - drawHeight) / 2
              } else {
                drawWidth = availableSize * aspectRatio
                offsetX = (size - drawWidth) / 2
              }
            }

            // Desenhar imagem
            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)

            // Converter para base64
            const dataUrl = canvas.toDataURL("image/png")
            icons[`${size}x${size}`] = dataUrl

            URL.revokeObjectURL(imageUrl)
            resolve(dataUrl)
          }
          img.onerror = reject
          img.src = imageUrl
        })

        // Pausa para não travar a UI
        await new Promise((resolve) => setTimeout(resolve, 100))
      }

      setGeneratedIcons(icons)
      onIconsGenerated?.(icons)
      console.log("✅ Ícones gerados:", Object.keys(icons))
    } catch (error) {
      console.error("❌ Erro ao gerar ícones:", error)
      alert("Erro ao gerar ícones. Tente novamente.")
    } finally {
      setGenerating(false)
      setProgress(0)
    }
  }

  const downloadIcon = (size: string, dataUrl: string) => {
    const link = document.createElement("a")
    link.download = `icon-${size}.png`
    link.href = dataUrl
    link.click()
  }

  const downloadAll = () => {
    Object.entries(generatedIcons).forEach(([size, dataUrl]) => {
      setTimeout(() => downloadIcon(size, dataUrl), 100)
    })
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Gerador de Ícones PWA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload */}
        <div className="space-y-3">
          <Label>Selecionar Imagem</Label>
          <div className="flex gap-3">
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/svg+xml,image/jpeg"
              onChange={handleFileSelect}
              className="flex-1"
            />
            <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="bg-transparent">
              <Upload className="h-4 w-4 mr-2" />
              Escolher
            </Button>
          </div>
          {selectedFile && (
            <p className="text-sm text-muted-foreground">
              ✅ {selectedFile.name} ({Math.round(selectedFile.size / 1024)}KB)
            </p>
          )}
        </div>

        {/* Preview da imagem selecionada */}
        {selectedFile && (
          <div className="flex justify-center">
            <img
              src={URL.createObjectURL(selectedFile) || "/placeholder.svg"}
              alt="Preview"
              className="w-24 h-24 object-contain border rounded-lg bg-gray-50"
            />
          </div>
        )}

        {/* Botão gerar */}
        <Button onClick={generateIcons} disabled={!selectedFile || generating} className="w-full">
          {generating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Gerando... {Math.round(progress)}%
            </>
          ) : (
            <>
              <ImageIcon className="h-4 w-4 mr-2" />
              Gerar Todos os Ícones
            </>
          )}
        </Button>

        {/* Progress bar */}
        {generating && <Progress value={progress} className="w-full" />}

        {/* Ícones gerados */}
        {Object.keys(generatedIcons).length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Ícones Gerados</h3>
              <Button onClick={downloadAll} size="sm" variant="outline" className="bg-transparent">
                <Download className="h-4 w-4 mr-2" />
                Baixar Todos
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {Object.entries(generatedIcons).map(([size, dataUrl]) => (
                <div key={size} className="text-center space-y-2">
                  <img
                    src={dataUrl || "/placeholder.svg"}
                    alt={`Icon ${size}`}
                    className="w-16 h-16 mx-auto border rounded-lg bg-gray-50"
                  />
                  <div className="text-xs text-muted-foreground">{size}</div>
                  <Button
                    onClick={() => downloadIcon(size, dataUrl)}
                    size="sm"
                    variant="outline"
                    className="w-full text-xs bg-transparent"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Baixar
                  </Button>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">📋 Próximos Passos:</h4>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Baixe todos os ícones gerados</li>
                <li>
                  Substitua os arquivos na pasta <code>/public/icons/</code>
                </li>
                <li>Limpe o cache do navegador</li>
                <li>Teste a instalação do PWA</li>
              </ol>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
