'use client'

import { useState } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameDay,
  parseISO,
  addMonths,
  subMonths,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DayStats, GoalStatus } from '@/types'
import { Card } from '@/components/ui/card'

interface CalendarWidgetProps {
  selectedDate: string
  onSelectDate: (date: string) => void
  dayStats: Record<string, DayStats>
  onMonthChange?: (year: number, month: number) => void
}

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function getStatus(stats: DayStats | undefined, dateStr: string): GoalStatus {
  const today = format(new Date(), 'yyyy-MM-dd')
  if (!stats || (!stats.any_data && dateStr <= today)) return dateStr > today ? 'empty' : 'empty'
  if (!stats.any_data) return 'empty'
  if (stats.all_goals_met) return 'met'
  if (stats.calorie_goal_met || stats.water_goal_met || stats.protein_goal_met) return 'partial'
  return 'missed'
}

const statusDot: Record<GoalStatus, string> = {
  met: 'bg-sage-400',
  partial: 'bg-amber-400',
  missed: 'bg-red-300',
  empty: 'bg-transparent',
}

export function CalendarWidget({
  selectedDate,
  onSelectDate,
  dayStats,
  onMonthChange,
}: CalendarWidgetProps) {
  const [viewDate, setViewDate] = useState(() => {
    const d = parseISO(selectedDate)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  const today = new Date()
  const monthStart = startOfMonth(viewDate)
  const monthEnd = endOfMonth(viewDate)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startOffset = getDay(monthStart)

  const changeMonth = (dir: 1 | -1) => {
    const newDate = dir === 1 ? addMonths(viewDate, 1) : subMonths(viewDate, 1)
    setViewDate(newDate)
    onMonthChange?.(newDate.getFullYear(), newDate.getMonth() + 1)
  }

  const handleSelectDay = (day: Date) => {
    const dateStr = format(day, 'yyyy-MM-dd')
    if (day > today) return
    onSelectDate(dateStr)
  }

  return (
    <Card className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-warm-900">
          {format(viewDate, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => changeMonth(-1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-warm-400 hover:bg-warm-100 hover:text-warm-700 transition-colors"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={() => changeMonth(1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-warm-400 hover:bg-warm-100 hover:text-warm-700 transition-colors"
            disabled={
              viewDate.getFullYear() === today.getFullYear() &&
              viewDate.getMonth() === today.getMonth()
            }
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_LABELS.map((d) => (
          <div key={d} className="text-center text-[10px] font-medium text-warm-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {/* Empty cells for offset */}
        {Array.from({ length: startOffset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const isSelected = isSameDay(day, parseISO(selectedDate))
          const isToday = isSameDay(day, today)
          const isFuture = day > today
          const status = getStatus(dayStats[dateStr], dateStr)

          return (
            <button
              key={dateStr}
              onClick={() => handleSelectDay(day)}
              disabled={isFuture}
              className={cn(
                'relative flex flex-col items-center justify-center py-1 rounded-xl transition-all',
                isSelected && 'bg-sage-500 shadow-sm',
                !isSelected && isToday && 'ring-2 ring-sage-400 ring-offset-1',
                !isSelected && !isFuture && 'hover:bg-warm-100',
                isFuture && 'opacity-30 cursor-default'
              )}
            >
              <span
                className={cn(
                  'text-xs font-medium leading-none',
                  isSelected ? 'text-white' : isToday ? 'text-sage-600 font-bold' : 'text-warm-700'
                )}
              >
                {format(day, 'd')}
              </span>
              {/* Status dot */}
              <span
                className={cn(
                  'mt-0.5 h-1 w-1 rounded-full',
                  isSelected ? 'bg-white/60' : statusDot[status]
                )}
              />
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-warm-100">
        {[
          { color: 'bg-sage-400', label: 'Goals met' },
          { color: 'bg-amber-400', label: 'Partial' },
          { color: 'bg-red-300', label: 'Missed' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1">
            <span className={cn('h-2 w-2 rounded-full', color)} />
            <span className="text-[10px] text-warm-400">{label}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
