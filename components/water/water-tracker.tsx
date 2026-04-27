'use client'

import { Droplets, Plus, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { pct } from '@/lib/utils'

interface WaterTrackerProps {
  glasses: number
  goal: number
  onIncrement: () => void
  onDecrement: () => void
  loading?: boolean
}

export function WaterTracker({
  glasses,
  goal,
  onIncrement,
  onDecrement,
  loading,
}: WaterTrackerProps) {
  const progress = pct(glasses, goal)
  const isGoalMet = glasses >= goal

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50">
              <Droplets size={16} className="text-blue-500" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-warm-800">Water Intake</h3>
              <p className="text-xs text-warm-400">250ml per glass</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xl font-bold text-warm-900">{glasses}</span>
            <span className="text-sm text-warm-400">/{goal}</span>
            {isGoalMet && (
              <p className="text-[10px] text-sage-500 font-medium mt-0.5">Goal reached!</p>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Progress bar */}
        <div className="h-2 w-full rounded-full bg-warm-100 overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-blue-400 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Glass grid */}
        <div className="grid grid-cols-8 gap-1.5 mb-4">
          {Array.from({ length: goal }).map((_, i) => {
            const filled = i < glasses
            return (
              <button
                key={i}
                onClick={() => {
                  if (filled && i === glasses - 1) onDecrement()
                  else if (!filled && i === glasses) onIncrement()
                }}
                className={cn(
                  'flex flex-col items-center justify-center aspect-square rounded-lg border-2 transition-all',
                  filled
                    ? 'border-blue-300 bg-blue-100 text-blue-600'
                    : 'border-warm-200 bg-warm-50 text-warm-300 hover:border-blue-200 hover:bg-blue-50'
                )}
                title={filled ? 'Click last glass to remove' : 'Click to add'}
              >
                <Droplets
                  size={14}
                  className={cn(
                    'transition-all',
                    filled ? 'fill-blue-300 text-blue-500' : 'text-warm-300'
                  )}
                />
              </button>
            )
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={onDecrement}
            disabled={glasses === 0 || loading}
            className="flex-1"
          >
            <Minus size={14} />
            Remove
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onIncrement}
            disabled={loading}
            className="flex-1"
          >
            <Plus size={14} />
            Add glass
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
