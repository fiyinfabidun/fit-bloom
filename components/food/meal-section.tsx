'use client'

import { useState } from 'react'
import { Plus, Trash2, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Meal, MealType } from '@/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AddMealModal } from './add-meal-modal'

// Custom SVG Icons
const BreakfastIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 9H17C17 9 18 9 18 10C18 11 17 13 12 13C7 13 6 11 6 10C6 9 7 9 7 9Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 9V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 9V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 13L6 17H18L19 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 5H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="5" r="1" fill="currentColor"/>
    <circle cx="9" cy="5" r="1" fill="currentColor"/>
    <circle cx="15" cy="5" r="1" fill="currentColor"/>
  </svg>
)

const LunchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 3C8.5 3 6 6 6 10C6 14 8.5 17 12 17C15.5 17 18 14 18 10C18 6 15.5 3 12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 10H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 6V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 17L5 21H19L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 17L8 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M15 17L16 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const DinnerIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19 12C19 15.87 15.87 19 12 19C8.13 19 5 15.87 5 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 3V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 5L9 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 5L15 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 12L7 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19 12L17 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 19V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 22H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 12H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const SnackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 5L7 9H17L16 5H8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6 9L5 19H19L18 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10 13H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 17H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 9V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="3" r="1" fill="currentColor"/>
  </svg>
)

interface MealSectionProps {
  mealType: MealType
  meals: Meal[]
  onAdd: (data: { meal_type: MealType; food_name: string; calories: number; protein: number }) => Promise<void>
  onDelete: (id: string) => void
}

const mealConfig: Record<MealType, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  breakfast: { 
    label: 'Breakfast', 
    icon: <BreakfastIcon />, 
    color: 'text-amber-600', 
    bg: 'bg-amber-50' 
  },
  lunch: { 
    label: 'Lunch', 
    icon: <LunchIcon />, 
    color: 'text-orange-600', 
    bg: 'bg-orange-50' 
  },
  dinner: { 
    label: 'Dinner', 
    icon: <DinnerIcon />, 
    color: 'text-indigo-600', 
    bg: 'bg-indigo-50' 
  },
  snack: { 
    label: 'Snacks', 
    icon: <SnackIcon />, 
    color: 'text-sage-600', 
    bg: 'bg-sage-50' 
  },
}

export function MealSection({ mealType, meals, onAdd, onDelete }: MealSectionProps) {
  const [open, setOpen] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const config = mealConfig[mealType]
  const total = meals.reduce((acc, m) => acc + m.calories, 0)
  const protein = meals.reduce((acc, m) => acc + m.protein, 0)

  return (
    <>
      <Card>
        {/* Section header */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-3 px-5 py-4 text-left"
        >
          <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg', config.bg, config.color)}>
            {config.icon}
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-warm-800">{config.label}</p>
            <p className="text-xs text-warm-400">
              {meals.length === 0
                ? 'Nothing logged yet'
                : `${total} kcal · ${protein}g protein`}
            </p>
          </div>
          <ChevronDown
            size={16}
            className={cn(
              'text-warm-300 transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>

        {/* Expandable content */}
        {open && (
          <div className="border-t border-warm-100 px-5 pb-4">
            {meals.length > 0 && (
              <ul className="flex flex-col gap-2 mt-3 mb-3">
                {meals.map((meal) => (
                  <li
                    key={meal.id}
                    className="flex items-center justify-between group rounded-xl px-3 py-2.5 bg-warm-50 hover:bg-warm-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0 mr-3">
                      <p className="text-sm font-medium text-warm-800 truncate">{meal.food_name}</p>
                      <p className="text-xs text-warm-400">
                        {meal.calories} kcal · {meal.protein}g protein
                      </p>
                    </div>
                    <button
                      onClick={() => onDelete(meal.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-warm-300 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setModalOpen(true)}
              className="w-full mt-1"
            >
              <Plus size={14} />
              Add food
            </Button>
          </div>
        )}
      </Card>

      <AddMealModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mealType={mealType}
        onAdd={onAdd}
      />
    </>
  )
}