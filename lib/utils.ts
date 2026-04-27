import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isToday, isFuture } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string, fmt = 'MMM d, yyyy') {
  return format(parseISO(dateStr), fmt)
}

export function todayISO() {
  return format(new Date(), 'yyyy-MM-dd')
}

export function isDateToday(dateStr: string) {
  return isToday(parseISO(dateStr))
}

export function isDateFuture(dateStr: string) {
  const d = parseISO(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return d > today
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function pct(value: number, total: number) {
  if (total === 0) return 0
  return clamp((value / total) * 100, 0, 100)
}
