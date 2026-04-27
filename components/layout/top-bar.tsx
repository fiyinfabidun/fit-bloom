'use client'

import { ChevronLeft, ChevronRight, Settings, CheckCircle } from 'lucide-react'
import { format, parseISO, addDays, subDays } from 'date-fns'
import { useApp } from '@/context/app-context'
import { isDateFuture } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()

export function TopBar() {
  const { selectedDate, setSelectedDate, profile, refreshProfile } = useApp()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    name: '',
    daily_calorie_goal: '2000',
    daily_protein_goal: '150',
    daily_water_goal: '8',
  })

  // Keep form in sync whenever profile loads/changes
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? '',
        daily_calorie_goal: String(profile.daily_calorie_goal ?? 2000),
        daily_protein_goal: String(profile.daily_protein_goal ?? 150),
        daily_water_goal: String(profile.daily_water_goal ?? 8),
      })
    }
  }, [profile])

  const prev = () => setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))
  const next = () => {
    const nextDate = addDays(parseISO(selectedDate), 1)
    if (!isDateFuture(format(nextDate, 'yyyy-MM-dd'))) {
      setSelectedDate(format(nextDate, 'yyyy-MM-dd'))
    }
  }

  const displayDate = (() => {
    const d = parseISO(selectedDate)
    const today = new Date()
    const yesterday = subDays(today, 1)
    if (format(d, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) return 'Today'
    if (format(d, 'yyyy-MM-dd') === format(yesterday, 'yyyy-MM-dd')) return 'Yesterday'
    return format(d, 'EEE, MMM d')
  })()

  const saveSettings = async () => {
    setSaveError('')
    setSaving(true)

    const payload = {
      name: form.name.trim() || 'User',
      daily_calorie_goal: Math.max(1, Number(form.daily_calorie_goal) || 2000),
      daily_protein_goal: Math.max(1, Number(form.daily_protein_goal) || 150),
      daily_water_goal: Math.max(1, Number(form.daily_water_goal) || 8),
    }

    if (!profile) {
      // No profile yet — insert fresh row
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setSaveError('Not logged in.'); setSaving(false); return }

      const { error } = await supabase
        .from('profiles')
        .insert({ user_id: user.id, ...payload })

      if (error) {
        setSaveError(error.message.includes('relation')
          ? 'Database not set up yet — please run supabase/schema.sql in your Supabase SQL Editor.'
          : error.message)
        setSaving(false)
        return
      }
    } else {
      const { error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('user_id', profile.user_id)

      if (error) {
        setSaveError(error.message)
        setSaving(false)
        return
      }
    }

    await refreshProfile()
    setSaving(false)
    setSaved(true)
    setTimeout(() => { setSaved(false); setSettingsOpen(false) }, 800)
  }

  return (
    <>
      <header className="flex items-center justify-between px-4 py-4 lg:px-6">
        <div className="flex items-center gap-2">
          <button
            onClick={prev}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-warm-400 hover:bg-warm-100 hover:text-warm-700 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-semibold text-warm-800 min-w-[90px] text-center">
            {displayDate}
          </span>
          <button
            onClick={next}
            disabled={isDateFuture(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-warm-400 hover:bg-warm-100 hover:text-warm-700 transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <button
          onClick={() => setSettingsOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-warm-100 text-warm-500 hover:bg-warm-200 hover:text-warm-800 transition-colors"
          title="Goals & Settings"
        >
          <Settings size={16} />
        </button>
      </header>

      <Modal
        open={settingsOpen}
        onClose={() => { setSaveError(''); setSettingsOpen(false) }}
        title="Goals & Settings"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Your name"
            placeholder="Alex"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Daily calorie goal (kcal)"
            type="number"
            min={1}
            value={form.daily_calorie_goal}
            onChange={(e) => setForm((f) => ({ ...f, daily_calorie_goal: e.target.value }))}
          />
          <Input
            label="Daily protein goal (g)"
            type="number"
            min={1}
            value={form.daily_protein_goal}
            onChange={(e) => setForm((f) => ({ ...f, daily_protein_goal: e.target.value }))}
          />
          <Input
            label="Daily water goal (glasses)"
            type="number"
            min={1}
            value={form.daily_water_goal}
            onChange={(e) => setForm((f) => ({ ...f, daily_water_goal: e.target.value }))}
          />

          {saveError && (
            <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3">
              <p className="text-sm text-red-600">{saveError}</p>
            </div>
          )}

          <Button
            onClick={saveSettings}
            loading={saving}
            className="w-full mt-1 gap-2"
          >
            {saved ? (
              <>
                <CheckCircle size={15} />
                Saved!
              </>
            ) : (
              'Save changes'
            )}
          </Button>
        </div>
      </Modal>
    </>
  )
}
