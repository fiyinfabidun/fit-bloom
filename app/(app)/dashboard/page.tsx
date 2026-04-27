'use client'

import { useState } from 'react'
import { format, getMonth, getYear } from 'date-fns'
import { Flame, Dumbbell, Droplets } from 'lucide-react'
import { useApp } from '@/context/app-context'
import { useMeals } from '@/hooks/use-meals'
import { useWater } from '@/hooks/use-water'
import { useCalendar } from '@/hooks/use-calendar'
import { CalendarWidget } from '@/components/calendar/calendar-widget'
import { StatsCard } from '@/components/dashboard/stats-card'
import { WeeklyChart } from '@/components/dashboard/weekly-chart'
import { StreakBadge } from '@/components/dashboard/streak-badge'
import { FoodPreview } from '@/components/dashboard/food-preview'
import { TopBar } from '@/components/layout/top-bar'

export default function DashboardPage() {
  const { user, profile, selectedDate, setSelectedDate } = useApp()

  const { meals, totals } = useMeals(user?.id, selectedDate)
  const { glasses } = useWater(user?.id, selectedDate)

  const today = new Date()
  const [calMonth, setCalMonth] = useState({
    year: getYear(today),
    month: getMonth(today) + 1,
  })

  const { dayStats, streak } = useCalendar(
    user?.id,
    calMonth.year,
    calMonth.month,
    profile
  )

  const calorieGoal = profile?.daily_calorie_goal ?? 2000
  const proteinGoal = profile?.daily_protein_goal ?? 150
  const waterGoal   = profile?.daily_water_goal ?? 8

  const firstName = profile?.name?.split(' ')[0] ?? 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'

  return (
    <div className="flex flex-col animate-fade-in">
      <TopBar />

      <div className="px-4 lg:px-6 pb-6 flex flex-col gap-5">

        {/* ── Greeting ── */}
        <div>
          <h1 className="text-4xl py-10 font-bold text-warm-900">
            {greeting}, {firstName}!
          </h1>
          <p className="text-sm text-warm-400 mt-0.5">
            {format(new Date(), 'EEEE, MMMM d')} — let&apos;s hit those goals.
          </p>
        </div>

        {/* ── Mobile: stats row (visible only below lg) ── */}
        <div className="grid grid-cols-3 gap-2 lg:hidden">
          <StatsCard label="Calories" value={totals.calories} goal={calorieGoal} unit="kcal" color="#e8692a" icon={<Flame size={14} />} />
          <StatsCard label="Protein"  value={Math.round(totals.protein)} goal={proteinGoal} unit="g" color="#3b82f6" icon={<Dumbbell size={14} />} />
          <StatsCard label="Water"    value={glasses} goal={waterGoal} unit="glasses" color="#3a8569" icon={<Droplets size={14} />} />
        </div>

        {/* ── Mobile: streak (visible only below lg) ── */}
        <div className="lg:hidden">
          <StreakBadge streak={streak} />
        </div>

        {/* ── Desktop two-column + Mobile single-column ── */}
        <div className="flex flex-col lg:grid lg:grid-cols-5 gap-5">

          {/* LEFT — Calendar + Weekly chart */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <CalendarWidget
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              dayStats={dayStats}
              onMonthChange={(year, month) => setCalMonth({ year, month })}
            />
            <WeeklyChart
              dayStats={dayStats}
              calorieGoal={calorieGoal}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </div>

          {/* RIGHT — Stats + Streak + Food preview */}
          <div className="lg:col-span-3 flex flex-col gap-4">

            {/* Stats — desktop only (hidden on mobile, shown above) */}
            <div className="hidden lg:grid grid-cols-3 gap-3">
              <StatsCard label="Calories" value={totals.calories} goal={calorieGoal} unit="kcal" color="#e8692a" icon={<Flame size={16} />} />
              <StatsCard label="Protein"  value={Math.round(totals.protein)} goal={proteinGoal} unit="g" color="#3b82f6" icon={<Dumbbell size={16} />} />
              <StatsCard label="Water"    value={glasses} goal={waterGoal} unit="glasses" color="#3a8569" icon={<Droplets size={16} />} />
            </div>

            {/* Streak — desktop only */}
            <div className="hidden lg:block">
              <StreakBadge streak={streak} />
            </div>

            {/* Food preview — shown on all screen sizes in right col on desktop */}
            <FoodPreview
              meals={meals}
              calorieGoal={calorieGoal}
              selectedDate={selectedDate}
            />
          </div>
        </div>

        {/* ── Mobile: food preview below the fold ── */}
        {/* Already rendered inside the two-column block above for both mobile and desktop */}

      </div>
    </div>
  )
}
