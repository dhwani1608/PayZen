'use client'

import { useEffect, useState } from 'react'
import { Bell, Menu, Moon, Search, Sun, User } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { SidebarContent } from '@/components/sidebar'
import { ensureDemoSession, SessionUser } from '@/lib/api'

export function Navbar() {
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<SessionUser | null>(null)
  const { setTheme, resolvedTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
    void ensureDemoSession()
      .then((session) => setUser(session.user))
      .catch(() => setUser(null))
  }, [])

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="h-full flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 flex-1">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="w-5 h-5" />
                <span className="sr-only">Open sidebar</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[290px]">
              <SidebarContent />
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 flex-1 max-w-lg">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search expenses, groups..."
            className="bg-transparent outline-none text-sm flex-1"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          disabled={!mounted}
        >
          {mounted && resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>

        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
        </button>

        <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-border">
          <div className="text-right">
            <p className="text-sm font-semibold text-foreground">{user?.name || 'Demo User'}</p>
            <p className="text-xs text-muted-foreground">{user?.email || 'Local session'}</p>
          </div>
          <button className="w-10 h-10 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </button>
        </div>
      </div>
      </div>
    </header>
  )
}
