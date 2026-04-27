'use client'

import { useState, type FormEvent, useRef } from 'react'
import { Modal } from '@/components/ui/modal'
import { Input, Textarea } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Zap, Dumbbell, Plus, Trash2, Upload, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()

interface AddRecipeModalProps {
  open: boolean
  onClose: () => void
  onAdd: (data: { 
    name: string
    ingredients: string
    directions: string[]
    image_url?: string | null
    calories: number
    protein: number 
  }) => Promise<void>
}

const GRADIENTS = [
  { from: '#f97316', to: '#fbbf24' },
  { from: '#ec4899', to: '#f43f5e' },
  { from: '#8b5cf6', to: '#6366f1' },
  { from: '#14b8a6', to: '#06b6d4' },
  { from: '#22c55e', to: '#84cc16' },
  { from: '#3b82f6', to: '#06b6d4' },
  { from: '#f59e0b', to: '#fcd34d' },
  { from: '#ef4444', to: '#f97316' },
]

const FOOD_EMOJIS = ['🥗','🍳','🥩','🍗','🥦','🍝','🌮','🥙','🍣','🥚','🍜','🥕','🍲','🥪','🍱','🫕','🥘','🫙','🍛','🥑']

function getStyle(name: string) {
  if (!name) return { gradient: GRADIENTS[0], emoji: '🍽️' }
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i)
    hash |= 0
  }
  const abs = Math.abs(hash)
  return { gradient: GRADIENTS[abs % GRADIENTS.length], emoji: FOOD_EMOJIS[abs % FOOD_EMOJIS.length] }
}

export function AddRecipeModal({ open, onClose, onAdd }: AddRecipeModalProps) {
  const [form, setForm] = useState({ 
    name: '', 
    ingredients: '', 
    directions: [''] as string[],
    image_url: '',
    calories: '', 
    protein: '' 
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { gradient, emoji } = getStyle(form.name)

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `${fileName}`
      
      const { error } = await supabase.storage
        .from('recipe-images')
        .upload(filePath, file)
      
      if (error) {
        console.error('Upload error:', error)
        return null
      }
      
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('recipe-images')
        .getPublicUrl(filePath)
      
      return publicUrl
    } catch (error) {
      console.error('Error uploading image:', error)
      return null
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file')
      return
    }
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB')
      return
    }
    
    // Show preview immediately
    const previewUrl = URL.createObjectURL(file)
    setImagePreview(previewUrl)
    setUploadingImage(true)
    
    // Upload to Supabase
    const publicUrl = await uploadImage(file)
    
    if (publicUrl) {
      setForm(f => ({ ...f, image_url: publicUrl }))
      console.log('Image uploaded successfully:', publicUrl)
    } else {
      alert('Failed to upload image. Please try again.')
      setImagePreview('')
    }
    
    setUploadingImage(false)
    
    // Clear file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeImage = () => {
    setForm(f => ({ ...f, image_url: '' }))
    setImagePreview('')
  }

  const addDirectionStep = () => {
    setForm(f => ({ ...f, directions: [...f.directions, ''] }))
  }

  const removeDirectionStep = (index: number) => {
    if (form.directions.length > 1) {
      setForm(f => ({ 
        ...f, 
        directions: f.directions.filter((_, i) => i !== index) 
      }))
    }
  }

  const updateDirectionStep = (index: number, value: string) => {
    const newDirections = [...form.directions]
    newDirections[index] = value
    setForm(f => ({ ...f, directions: newDirections }))
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Recipe name is required'
    if (!form.ingredients.trim()) e.ingredients = 'Ingredients are required'
    if (form.directions.some(step => !step.trim())) e.directions = 'All direction steps must be filled'
    if (!form.calories || Number(form.calories) < 0) e.calories = 'Enter valid calories'
    if (!form.protein || Number(form.protein) < 0) e.protein = 'Enter valid protein'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Don't submit if still uploading image
    if (uploadingImage) {
      alert('Please wait for image to finish uploading')
      return
    }
    
    if (!validate()) return
    
    setLoading(true)
    
    const recipeData = {
      name: form.name.trim(),
      ingredients: form.ingredients.trim(),
      directions: form.directions.filter(step => step.trim()),
      image_url: form.image_url || null,
      calories: Number(form.calories),
      protein: Number(form.protein),
    }
    
    try {
      await onAdd(recipeData)
      // Reset form
      setForm({ 
        name: '', 
        ingredients: '', 
        directions: [''], 
        image_url: '', 
        calories: '', 
        protein: '' 
      })
      setImagePreview('')
      setErrors({})
      onClose()
    } catch (error) {
      console.error('Error saving recipe:', error)
      alert('Failed to save recipe. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    if (!uploadingImage) {
      setForm({ 
        name: '', 
        ingredients: '', 
        directions: [''], 
        image_url: '', 
        calories: '', 
        protein: '' 
      })
      setImagePreview('')
      setErrors({})
      onClose()
    }
  }

  return (
    <Modal open={open} onClose={reset} title="New Recipe">
      {/* Live card preview */}
      <div className="mb-4 rounded-2xl overflow-hidden border border-warm-100">
        {(form.image_url || imagePreview) && (
          <div className="relative h-32 w-full overflow-hidden">
            <img 
              src={imagePreview || form.image_url} 
              alt="Preview" 
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div
          className="relative flex h-20 items-center justify-center"
          style={{ background: (form.image_url || imagePreview) ? 'linear-gradient(135deg, rgba(0,0,0,0.4), rgba(0,0,0,0.6))' : `linear-gradient(135deg, ${gradient.from}, ${gradient.to})` }}
        >
          {!(form.image_url || imagePreview) && <span className="relative text-4xl">{emoji}</span>}
          {uploadingImage && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="text-white text-sm">Uploading...</div>
            </div>
          )}
        </div>
        <div className="px-3 py-2.5 bg-white flex items-center justify-between">
          <span className="text-xs font-semibold text-warm-700 truncate flex-1 mr-2">
            {form.name || 'Recipe name…'}
          </span>
          <div className="flex gap-1.5 shrink-0">
            {form.calories && (
              <span className="flex items-center gap-0.5 rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-600">
                <Zap size={9} />{form.calories} kcal
              </span>
            )}
            {form.protein && (
              <span className="flex items-center gap-0.5 rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600">
                <Dumbbell size={9} />{form.protein}g
              </span>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto px-1">
        <Input
          label="Recipe name *"
          placeholder="e.g. Protein-packed salad"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          error={errors.name}
          autoFocus
        />

        {/* Image Upload */}
        <div>
          <label className="text-sm font-medium text-warm-700 mb-2 block">
            Recipe Image (optional)
          </label>
          <div className="flex gap-2">
            <Button
              type="button"
              // variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
              className="flex-1"
            >
              <Upload size={14} className="mr-2" />
              {uploadingImage ? 'Uploading...' : 'Upload Image'}
            </Button>
            {(form.image_url || imagePreview) && !uploadingImage && (
              <Button
                type="button"
                // variant="outline"
                onClick={removeImage}
                className="text-red-600 hover:text-red-700"
              >
                <X size={14} />
              </Button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <p className="text-xs text-warm-400 mt-1">
            JPG, PNG or GIF up to 5MB
          </p>
        </div>

        <Textarea
          label="Ingredients *"
          placeholder="List your ingredients here...&#10;2 chicken breasts&#10;1 cup mixed greens&#10;1/4 cup cherry tomatoes"
          rows={3}
          value={form.ingredients}
          onChange={(e) => setForm((f) => ({ ...f, ingredients: e.target.value }))}
          error={errors.ingredients}
        />

        {/* Directions */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-warm-700">
            Directions *
          </label>
          <div className="space-y-3">
            {form.directions.map((step, index) => (
              <div key={index} className="flex gap-2">
                <div className="flex-shrink-0 w-8 h-8 bg-warm-100 rounded-full flex items-center justify-center text-xs font-medium text-warm-600">
                  {index + 1}
                </div>
                <Textarea
                  value={step}
                  onChange={(e) => updateDirectionStep(index, e.target.value)}
                  placeholder={`Step ${index + 1}: Describe the preparation...`}
                  rows={2}
                  className="flex-1"
                />
                {form.directions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDirectionStep(index)}
                    className="flex-shrink-0 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <Button
            type="button"
            // variant="outline"
            size="sm"
            onClick={addDirectionStep}
            className="mt-2"
          >
            <Plus size={14} className="mr-1" />
            Add step
          </Button>
          {errors.directions && (
            <p className="text-xs text-red-500 mt-1">{errors.directions}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Calories (kcal) *"
            type="number"
            min={0}
            placeholder="400"
            value={form.calories}
            onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))}
            error={errors.calories}
          />
          <Input
            label="Protein (g) *"
            type="number"
            min={0}
            step="0.1"
            placeholder="35"
            value={form.protein}
            onChange={(e) => setForm((f) => ({ ...f, protein: e.target.value }))}
            error={errors.protein}
          />
        </div>
        
        <Button 
          type="submit" 
          loading={loading} 
          disabled={uploadingImage}
          className="w-full mt-1"
        >
          {uploadingImage ? 'Uploading image...' : 'Save recipe'}
        </Button>
      </form>
    </Modal>
  )
}