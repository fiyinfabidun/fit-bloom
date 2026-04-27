import { Flame } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StreakBadgeProps {
  streak: number
}

export function StreakBadge({ streak }: StreakBadgeProps) {
  const isActive = streak > 0

  return (
    <Card
      className={cn(
        'flex items-center gap-3 px-4 py-3 transition-colors',
        isActive && 'border-amber-200 bg-amber-50'
      )}
    >
      <div
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-xl shrink-0',
          isActive ? 'bg-amber-100' : 'bg-warm-100'
        )}
      >
        <Flame
          size={20}
          className={cn(isActive ? 'text-amber-500' : 'text-warm-300')}
          fill={isActive ? '#f59e0b' : 'none'}
        />
      </div>
      <div>
        <p className="text-lg font-bold text-warm-900 leading-none">
          {streak}
          <span className="text-sm font-normal text-warm-500 ml-1">
            day{streak !== 1 ? 's' : ''}
          </span>
        </p>
        <p className="text-xs text-warm-400 mt-0.5">
          {streak === 0
            ? 'Start your streak today!'
            : streak === 1
            ? 'Streak started – keep going!'
            : `${streak}-day streak – amazing!`}
        </p>
      </div>
    </Card>
  )
}
