export interface Profile {
  id: string
  user_id: string
  name: string
  avatar_url?: string
  daily_calorie_goal: number
  daily_protein_goal: number
  daily_water_goal: number
  created_at: string
  updated_at: string
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface Meal {
  id: string
  user_id: string
  date: string
  meal_type: MealType
  food_name: string
  calories: number
  protein: number
  created_at: string
}

export interface WaterLog {
  id: string
  user_id: string
  date: string
  glasses: number
  created_at: string
  updated_at: string
}

// types/recipe.ts or similar
export interface Recipe {
  id: string
  user_id: string
  name: string
  ingredients: string 
  directions: string[]  // NEW - array of steps
  image_url: string | null  // NEW - URL to image
  calories: number
  protein: number
  created_at: string
}

export interface DayStats {
  date: string
  calories: number
  protein: number
  water: number
  calorie_goal_met: boolean
  protein_goal_met: boolean
  water_goal_met: boolean
  all_goals_met: boolean
  any_data: boolean
}

export type GoalStatus = 'met' | 'partial' | 'missed' | 'empty'
