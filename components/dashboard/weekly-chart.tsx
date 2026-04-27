'use client'

import { format, subDays, parseISO } from 'date-fns'
import type { DayStats } from '@/types'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface WeeklyChartProps {
  dayStats: Record<string, DayStats>
  calorieGoal: number
  selectedDate: string
  onSelectDate: (date: string) => void
}

export function WeeklyChart({
  dayStats,
  calorieGoal,
  selectedDate,
  onSelectDate,
}: WeeklyChartProps) {
  const today = new Date()
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(today, 6 - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    return {
      dateStr,
      label: format(d, 'EEE'),
      dayNum: format(d, 'd'),
      calories: dayStats[dateStr]?.calories ?? 0,
      met: dayStats[dateStr]?.calorie_goal_met ?? false,
    }
  })

  const maxCal = Math.max(...days.map((d) => d.calories), calorieGoal)

  return (
    <Card>
      <CardHeader>
        <h3 className="text-sm font-semibold text-warm-800">Weekly Calories</h3>
        <p className="text-xs text-warm-400 mt-0.5">Last 7 days vs {calorieGoal} kcal goal</p>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2 h-28">
          {days.map(({ dateStr, label, dayNum, calories, met }) => {
            const height = maxCal > 0 ? (calories / maxCal) * 100 : 0
            const isSelected = dateStr === selectedDate
            const goalLineH = maxCal > 0 ? (calorieGoal / maxCal) * 100 : 100

            return (
              <button
                key={dateStr}
                onClick={() => onSelectDate(dateStr)}
                className="flex flex-col items-center gap-1 flex-1 group"
              >
                <span className="text-[9px] text-warm-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {calories > 0 ? `${calories}` : '–'}
                </span>
                <div className="relative w-full flex-1 flex items-end">
                  {/* Goal line */}
                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-warm-200 pointer-events-none"
                    style={{ bottom: `${goalLineH}%` }}
                  />
                  {/* Bar */}
                  <div
                    className={cn(
                      'w-full rounded-t-lg transition-all duration-500',
                      isSelected
                        ? 'opacity-100'
                        : 'opacity-70 group-hover:opacity-100',
                      met ? 'bg-sage-400' : calories > 0 ? 'bg-bloom-300' : 'bg-warm-100'
                    )}
                    style={{ height: `${Math.max(height, calories > 0 ? 4 : 0)}%` }}
                  />
                </div>
                <span
                  className={cn(
                    'text-[10px] leading-none',
                    isSelected ? 'text-sage-600 font-bold' : 'text-warm-400'
                  )}
                >
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
