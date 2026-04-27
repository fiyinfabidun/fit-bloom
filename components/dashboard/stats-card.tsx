import { cn } from '@/lib/utils'
import { ProgressRing } from '@/components/ui/progress-ring'
import { Card } from '@/components/ui/card'

interface StatsCardProps {
  label: string
  value: number
  goal: number
  unit: string
  color: string
  trackColor?: string
  icon: React.ReactNode
}

export function StatsCard({ label, value, goal, unit, color, trackColor, icon }: StatsCardProps) {
  const pct = Math.min((value / (goal || 1)) * 100, 100)
  const over = value > goal

  return (
    <Card className="flex flex-col items-center gap-3 p-4 text-center">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${color}18` }}>
        <span style={{ color }}>{icon}</span>
      </div>
      <ProgressRing
        value={value}
        max={goal}
        size={88}
        strokeWidth={8}
        color={color}
        trackColor={trackColor ?? '#e8e7de'}
        label={String(value)}
        sublabel={unit}
      />
      <div>
        <p className="text-xs font-medium text-warm-500">{label}</p>
        <p className={cn('text-[11px] mt-0.5', over ? 'text-amber-500' : 'text-warm-400')}>
          {over ? `+${value - goal} over` : `${goal - value} left`}
        </p>
        <div className="mt-1.5 h-1 w-16 mx-auto rounded-full bg-warm-100 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
      </div>
    </Card>
  )
}
