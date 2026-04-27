-- ================================================================
-- FitBloom Database Schema
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ================================================================

-- ─── PROFILES ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name            TEXT NOT NULL DEFAULT '',
  avatar_url      TEXT,
  daily_calorie_goal  INTEGER NOT NULL DEFAULT 2000,
  daily_protein_goal  INTEGER NOT NULL DEFAULT 150,
  daily_water_goal    INTEGER NOT NULL DEFAULT 8,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── MEALS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.meals (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date        DATE NOT NULL,
  meal_type   TEXT NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
  food_name   TEXT NOT NULL,
  calories    INTEGER NOT NULL DEFAULT 0,
  protein     NUMERIC(6,1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS meals_user_date_idx ON public.meals (user_id, date);

-- ─── WATER LOGS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.water_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date        DATE NOT NULL,
  glasses     INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, date)
);

CREATE INDEX IF NOT EXISTS water_logs_user_date_idx ON public.water_logs (user_id, date);

-- ─── RECIPES ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.recipes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name        TEXT NOT NULL,
  ingredients TEXT NOT NULL DEFAULT '',
  calories    INTEGER NOT NULL DEFAULT 0,
  protein     NUMERIC(6,1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS recipes_user_idx ON public.recipes (user_id);


-- ================================================================
-- ROW LEVEL SECURITY
-- ================================================================

ALTER TABLE public.profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes   ENABLE ROW LEVEL SECURITY;


-- Profiles policies
CREATE POLICY "profiles: select own"  ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "profiles: insert own"  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "profiles: update own"  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Meals policies
CREATE POLICY "meals: select own"  ON public.meals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "meals: insert own"  ON public.meals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "meals: update own"  ON public.meals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "meals: delete own"  ON public.meals FOR DELETE USING (auth.uid() = user_id);

-- Water logs policies
CREATE POLICY "water_logs: select own"  ON public.water_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "water_logs: insert own"  ON public.water_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "water_logs: update own"  ON public.water_logs FOR UPDATE USING (auth.uid() = user_id);

-- Recipes policies
CREATE POLICY "recipes: select own"  ON public.recipes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recipes: insert own"  ON public.recipes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recipes: update own"  ON public.recipes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recipes: delete own"  ON public.recipes FOR DELETE USING (auth.uid() = user_id);


-- ================================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- The trigger fires when a new user is created in auth.users and
-- automatically creates a matching row in public.profiles.
-- ================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    )
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ================================================================
-- UPDATED_AT HELPER (keeps water_logs.updated_at current)
-- ================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER water_logs_updated_at
  BEFORE UPDATE ON public.water_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
