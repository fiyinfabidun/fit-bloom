'use client'

import { Trash2, Zap, Dumbbell, ChevronDown, ListOrdered } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { Recipe } from '@/types'
import { Card } from '@/components/ui/card'

interface RecipeCardProps {
  recipe: Recipe
  onDelete: (id: string) => void
}

const GRADIENTS = [
  { from: '#f97316', to: '#fbbf24', text: '#7c2d12' },  // orange-amber
  { from: '#ec4899', to: '#f43f5e', text: '#831843' },  // pink-rose
  { from: '#8b5cf6', to: '#6366f1', text: '#2e1065' },  // violet-indigo
  { from: '#14b8a6', to: '#06b6d4', text: '#042f2e' },  // teal-cyan
  { from: '#22c55e', to: '#84cc16', text: '#14532d' },  // green-lime
  { from: '#3b82f6', to: '#06b6d4', text: '#1e3a5f' },  // blue-cyan
  { from: '#f59e0b', to: '#fcd34d', text: '#78350f' },  // amber-yellow
  { from: '#ef4444', to: '#f97316', text: '#7f1d1d' },  // red-orange
]

const FOOD_EMOJIS = ['🥗','🍳','🥩','🍗','🥦','🍝','🌮','🥙','🍣','🥚','🍜','🥕','🍲','🥪','🍱','🫕','🥘','🫙','🍛','🥑']

function getStyle(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i)
    hash |= 0
  }
  const abs = Math.abs(hash)
  return {
    gradient: GRADIENTS[abs % GRADIENTS.length],
    emoji: FOOD_EMOJIS[abs % FOOD_EMOJIS.length],
  }
}

export function RecipeCard({ recipe, onDelete }: RecipeCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [showDirections, setShowDirections] = useState(false)
  const { gradient, emoji } = getStyle(recipe.name)

  const hasImage = recipe.image_url && recipe.image_url.trim() !== ''

  return (
    <Card className="overflow-hidden flex flex-col">
      {/* Image or Gradient banner */}
      {hasImage ? (
        <div className="relative h-40 w-full overflow-hidden shrink-0 bg-warm-100">
          <img
            src={recipe.image_url!}
            alt={recipe.name}
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none'
              // Fallback to gradient would go here, but we'll let the parent handle it
            }}
          />
          {/* Gradient overlay for better text contrast if needed */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          
          {/* Delete button */}
          <button
            onClick={() => onDelete(recipe.id)}
            className="absolute top-2.5 right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-lg bg-black/30 text-white hover:bg-black/50 backdrop-blur-sm transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      ) : (
        <div
          className="relative flex h-28 items-center justify-center shrink-0"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}, ${gradient.to})`,
          }}
        >
          {/* Decorative circles */}
          <div
            className="absolute -top-4 -right-4 h-20 w-20 rounded-full opacity-20"
            style={{ background: gradient.to }}
          />
          <div
            className="absolute -bottom-3 -left-3 h-14 w-14 rounded-full opacity-20"
            style={{ background: gradient.from }}
          />
          {/* Emoji */}
          <span className="relative text-5xl drop-shadow-sm select-none">{emoji}</span>

          {/* Delete button */}
          <button
            onClick={() => onDelete(recipe.id)}
            className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-white hover:bg-white/40 transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <h3 className="text-sm font-semibold text-warm-900 leading-snug line-clamp-2">
          {recipe.name}
        </h3>

        {/* Macros */}
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-100 px-3 py-1.5 flex-1">
            <Zap size={12} className="text-amber-500 shrink-0" />
            <span className="text-xs font-bold text-amber-700">{recipe.calories}</span>
            <span className="text-[10px] text-amber-500">kcal</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-100 px-3 py-1.5 flex-1">
            <Dumbbell size={12} className="text-blue-500 shrink-0" />
            <span className="text-xs font-bold text-blue-700">{recipe.protein}g</span>
            <span className="text-[10px] text-blue-500">protein</span>
          </div>
        </div>

        {/* Ingredients toggle */}
        <button
          onClick={() => {
            setExpanded((v) => !v)
            if (showDirections) setShowDirections(false)
          }}
          className="flex w-full items-center justify-between rounded-xl border border-warm-100 bg-warm-50 px-3 py-2 text-xs text-warm-600 hover:bg-warm-100 transition-colors"
        >
          <span className="font-medium">Ingredients</span>
          <ChevronDown
            size={13}
            className={cn('text-warm-400 transition-transform duration-200', expanded && 'rotate-180')}
          />
        </button>

        {expanded && (
          <div className="space-y-2 -mt-1 px-1">
            <p className="text-xs text-warm-500 leading-relaxed whitespace-pre-wrap">
              {recipe.ingredients}
            </p>
          </div>
        )}

        {/* Directions toggle - only show if directions exist */}
        {recipe.directions && recipe.directions.length > 0 && (
          <>
            <button
              onClick={() => {
                setShowDirections((v) => !v)
                if (expanded) setExpanded(false)
              }}
              className="flex w-full items-center justify-between rounded-xl border border-warm-100 bg-warm-50 px-3 py-2 text-xs text-warm-600 hover:bg-warm-100 transition-colors"
            >
              <span className="flex items-center gap-2 font-medium">
                <ListOrdered size={12} />
                Directions ({recipe.directions.length} steps)
              </span>
              <ChevronDown
                size={13}
                className={cn('text-warm-400 transition-transform duration-200', showDirections && 'rotate-180')}
              />
            </button>

            {showDirections && (
              <div className="space-y-3 -mt-1 px-1">
                {recipe.directions.map((step, index) => (
                  <div key={index} className="flex gap-2">
                    <div className="flex-shrink-0 w-5 h-5 bg-warm-100 rounded-full flex items-center justify-center text-[10px] font-medium text-warm-600 mt-0.5">
                      {index + 1}
                    </div>
                    <p className="text-xs text-warm-500 leading-relaxed flex-1">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  )
}