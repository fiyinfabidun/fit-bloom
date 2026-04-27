'use client'

import { useState } from 'react'
import { Plus, BookOpen } from 'lucide-react'
import { useApp } from '@/context/app-context'
import { useRecipes } from '@/hooks/use-recipes'
import { RecipeCard } from '@/components/recipes/recipe-card'
import { AddRecipeModal } from '@/components/recipes/add-recipe-modal'
import { TopBar } from '@/components/layout/top-bar'
import { Button } from '@/components/ui/button'

export default function RecipesPage() {
  const { user } = useApp()
  const { recipes, loading, addRecipe, deleteRecipe } = useRecipes(user?.id)
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="flex flex-col animate-fade-in">
      <TopBar />
      <div className="px-4 lg:px-6 flex flex-col gap-5 pb-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-warm-900">Recipes</h1>
            <p className="text-sm text-warm-400 mt-0.5">
              {recipes.length} saved recipe{recipes.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button onClick={() => setModalOpen(true)} size="sm">
            <Plus size={15} />
            New recipe
          </Button>
        </div>

        {/* Empty state */}
        {!loading && recipes.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-warm-100">
              <BookOpen size={28} className="text-warm-300" />
            </div>
            <div>
              <p className="text-base font-semibold text-warm-700">No recipes yet</p>
              <p className="text-sm text-warm-400 mt-1">
                Save your favourite meals here for quick access
              </p>
            </div>
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={15} />
              Create your first recipe
            </Button>
          </div>
        )}

        {/* Recipe grid */}
        {recipes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} onDelete={deleteRecipe} />
            ))}
          </div>
        )}
      </div>

      <AddRecipeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={addRecipe}
      />
    </div>
  )
}
