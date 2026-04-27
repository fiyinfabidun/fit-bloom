'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { MealType } from '@/types'

interface AddMealModalProps {
  open: boolean
  onClose: () => void
  mealType: MealType
  onAdd: (data: { meal_type: MealType; food_name: string; calories: number; protein: number }) => Promise<void>
}

const mealTypeLabels: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

export function AddMealModal({ open, onClose, mealType, onAdd }: AddMealModalProps) {
  const [form, setForm] = useState({ food_name: '', calories: '', protein: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.food_name.trim()) e.food_name = 'Food name is required'
    if (!form.calories || Number(form.calories) < 0) e.calories = 'Enter valid calories'
    if (!form.protein || Number(form.protein) < 0) e.protein = 'Enter valid protein'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    await onAdd({
      meal_type: mealType,
      food_name: form.food_name.trim(),
      calories: Number(form.calories),
      protein: Number(form.protein),
    })
    setForm({ food_name: '', calories: '', protein: '' })
    setLoading(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={() => { setForm({ food_name: '', calories: '', protein: '' }); setErrors({}); onClose() }}
      title={`Add to ${mealTypeLabels[mealType]}`}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Food name"
          placeholder="e.g. Grilled chicken breast"
          value={form.food_name}
          onChange={(e) => setForm((f) => ({ ...f, food_name: e.target.value }))}
          error={errors.food_name}
          autoFocus
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Calories (kcal)"
            type="number"
            min={0}
            placeholder="350"
            value={form.calories}
            onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))}
            error={errors.calories}
          />
          <Input
            label="Protein (g)"
            type="number"
            min={0}
            step="0.1"
            placeholder="30"
            value={form.protein}
            onChange={(e) => setForm((f) => ({ ...f, protein: e.target.value }))}
            error={errors.protein}
          />
        </div>
        <Button type="submit" loading={loading} className="w-full mt-1">
          Add food
        </Button>
      </form>
    </Modal>
  )
}
