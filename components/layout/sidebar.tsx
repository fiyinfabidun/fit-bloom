'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Utensils, Droplets, BookOpen, LogOut, Leaf } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useApp } from '@/context/app-context'

const supabase = createClient()

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/food', label: 'Food Log', icon: Utensils },
  { href: '/water', label: 'Water', icon: Droplets },
  { href: '/recipes', label: 'Recipes', icon: BookOpen },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { profile } = useApp()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const initials = profile?.name
    ? profile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?'

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-warm-100 z-30">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-warm-100">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-500">
          <Leaf size={18} className="text-white" />
        </div>
        <span className="text-lg font-bold text-warm-900 tracking-tight">FitBloom</span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-3 py-4 flex-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-sage-50 text-sage-700 font-semibold'
                  : 'text-warm-500 hover:bg-warm-50 hover:text-warm-800'
              )}
            >
              <Icon
                size={18}
                className={cn(active ? 'text-sage-600' : 'text-warm-400')}
              />
              {label}
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sage-500" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="px-3 pb-4 border-t border-warm-100 pt-4">
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 mb-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-100 text-sage-700 text-sm font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-warm-900 truncate">{profile?.name ?? 'User'}</p>
            <p className="text-xs text-warm-400 truncate">
              {profile?.daily_calorie_goal} kcal goal
            </p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-warm-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
