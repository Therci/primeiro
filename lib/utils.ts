import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { CalendarEvent } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date)
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.setDate(diff))
}

export function getWeekEnd(date: Date): Date {
  const weekStart = getWeekStart(date)
  return new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000)
}

export function getMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function getMonthEnd(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function isSameDay(date1: Date, date2: Date): boolean {
  return date1.toDateString() === date2.toDateString()
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date())
}

export function getEventDuration(event: CalendarEvent): string {
  if (event.isAllDay) return "Dia inteiro"

  const duration = event.endTime.getTime() - event.startTime.getTime()
  const hours = Math.floor(duration / (1000 * 60 * 60))
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))

  if (hours === 0) return `${minutes}min`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}min`
}

export function extractAuditoriumFromLocation(location?: string): string {
  if (!location) return "Não especificado"

  // Tentar extrair auditório do texto
  const auditoriumMatch = location.match(/auditório\s*(\d+)/i)
  if (auditoriumMatch) {
    return `Auditório ${auditoriumMatch[1]}`
  }

  return location
}

export function getAuditoriumColor(auditorium: string): string {
  // Importar as cores dos auditórios
  const colors = {
    "Auditório 1": "#FF5722",
    "Auditório 2": "#2196F3",
    "Auditório 3": "#4CAF50",
    "Auditório 4": "#FF9800",
    "Auditório 5": "#9C27B0",
    "Auditório 6": "#F44336",
    "Auditório 7": "#795548",
    "Auditório 8": "#607D8B",
  }

  if (colors[auditorium as keyof typeof colors]) {
    return colors[auditorium as keyof typeof colors]
  }

  // Gerar cor baseada no hash do nome
  let hash = 0
  for (let i = 0; i < auditorium.length; i++) {
    hash = auditorium.charCodeAt(i) + ((hash << 5) - hash)
  }

  const defaultColors = ["#FF5722", "#2196F3", "#4CAF50", "#FF9800", "#9C27B0", "#F44336", "#795548", "#607D8B"]
  return defaultColors[Math.abs(hash) % defaultColors.length]
}

// Função para detectar se é mobile
export function isMobile(): boolean {
  if (typeof window === "undefined") return false
  return window.innerWidth < 768
}

// Função para debounce (útil para filtros)
export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}
