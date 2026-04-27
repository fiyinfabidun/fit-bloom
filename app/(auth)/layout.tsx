import { Leaf } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-warm-50 px-4 py-12">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage-500 shadow-sm">
          <Leaf size={20} className="text-white" />
        </div>
        <span className="text-2xl font-bold text-warm-900 tracking-tight">FitBloom</span>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm rounded-3xl bg-white shadow-sm border border-warm-100 p-8">
        {children}
      </div>

      <p className="mt-6 text-xs text-warm-400 text-center">
        Your personal nutrition & wellness tracker
      </p>
    </div>
  )
}
