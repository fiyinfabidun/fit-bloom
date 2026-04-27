'use client'

import { useApp } from '@/context/app-context'
import { useWater } from '@/hooks/use-water'
import { WaterTracker } from '@/components/water/water-tracker'
import { TopBar } from '@/components/layout/top-bar'
import { Card } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import { Droplets } from 'lucide-react'

export default function WaterPage() {
  const { user, profile, selectedDate } = useApp()
  const { glasses, loading, increment, decrement } = useWater(user?.id, selectedDate)

  const goal = profile?.daily_water_goal ?? 8
  const mlConsumed = glasses * 250
  const mlGoal = goal * 250

  return (
    <div className="flex flex-col animate-fade-in">
      <TopBar />
      <div className="px-4 lg:px-6 flex flex-col gap-5 pb-6">
        <div>
          <h1 className="text-xl font-bold text-warm-900">Water Intake</h1>
          <p className="text-sm text-warm-400 mt-0.5">
            {formatDate(selectedDate, 'EEEE, MMMM d')}
          </p>
        </div>

        {/* Big stat */}
        <Card className="flex flex-col items-center py-8 gap-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 mb-2">
            <Droplets size={32} className="text-blue-400" />
          </div>
          <p className="text-4xl font-bold text-warm-900">{mlConsumed}ml</p>
          <p className="text-sm text-warm-400">of {mlGoal}ml daily goal</p>
          {glasses >= goal && (
            <div className="mt-2 rounded-full bg-sage-50 border border-sage-200 px-4 py-1.5">
              <p className="text-xs font-semibold text-sage-600">Goal reached today!</p>
            </div>
          )}
        </Card>

        {/* Water tracker */}
        <WaterTracker
          glasses={glasses}
          goal={goal}
          onIncrement={increment}
          onDecrement={decrement}
          loading={loading}
        />

        {/* Tips */}
        <Card className="p-4 bg-blue-50 border-blue-100">
          <h3 className="text-xs font-semibold text-blue-700 mb-2">Hydration tips</h3>
          <ul className="flex flex-col gap-1.5">
            {[
              'Drink a glass of water first thing in the morning',
              'Carry a water bottle with you throughout the day',
              'Add lemon or cucumber for a flavour boost',
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2 text-xs text-blue-600">
                <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
                {tip}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
