"use client"

import { useState } from "react"

interface CompanyLogoProps {
  src?: string
  alt?: string
  fallbackText?: string
  size?: "sm" | "md" | "lg"
  className?: string
}

export function CompanyLogo({
  src,
  alt = "Logo da Empresa",
  fallbackText = "Agenda Interna",
  size = "md",
  className = "",
}: CompanyLogoProps) {
  const [imageError, setImageError] = useState(false)

  const sizeClasses = {
    sm: "h-6 w-auto",
    md: "h-8 w-auto",
    lg: "h-12 w-auto",
  }

  const textSizeClasses = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-xl",
  }

  // Se não há src ou houve erro, mostrar texto
  if (!src || imageError) {
    return <div className={`font-bold text-primary ${textSizeClasses[size]} ${className}`}>{fallbackText}</div>
  }

  return (
    <img
      src={src || "/placeholder.svg"}
      alt={alt}
      className={`${sizeClasses[size]} ${className}`}
      onError={() => setImageError(true)}
      onLoad={() => setImageError(false)}
    />
  )
}
