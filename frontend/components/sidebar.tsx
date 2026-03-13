'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Activity,
  BarChart3,
  DollarSign,
  HandCoins,
  LogOut,
  Settings,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { icon: BarChart3, label: 'Dashboard', href: '/dashboard' },
  { icon: Users, label: 'Groups', href: '/groups' },
  { icon: HandCoins, label: 'Settlements', href: '/settlements' },
  { icon: Activity, label: 'Activity', href: '/activity' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: Settings, label: 'Settings', href: '/settings' },
]

interface SidebarContentProps {
  onNavigate?: () => void
}

export function SidebarContent({ onNavigate }: SidebarContentProps) {
  const pathname = usePathname()

  return (
    <>
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-2" onClick={onNavigate}>
          <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="font-bold text-xl text-sidebar-foreground leading-none">PayZen</p>
            <p className="text-xs text-muted-foreground mt-1">Smart Expense Split</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
              pathname === item.href
                ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:translate-x-0.5'
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <button
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem('payzen.demo.token')
              window.localStorage.removeItem('payzen.demo.user')
              window.location.href = '/dashboard'
            }
          }}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-72 bg-sidebar/95 border-r border-sidebar-border lg:flex lg:flex-col backdrop-blur">
      <SidebarContent />
    </aside>
  )
}
