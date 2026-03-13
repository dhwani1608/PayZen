'use client'

import { AppLayout } from '@/components/layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { User, Lock, Bell, LogOut, MoonStar } from 'lucide-react'

export default function SettingsPage() {
  const settings = [
    {
      icon: User,
      title: 'Profile Settings',
      description: 'Update your personal information and profile picture',
      action: 'Edit Profile',
    },
    {
      icon: Lock,
      title: 'Security & Privacy',
      description: 'Change your password and manage security settings',
      action: 'Manage Security',
    },
    {
      icon: Bell,
      title: 'Notifications',
      description: 'Manage notification preferences',
      action: 'Preferences',
    },
    {
      icon: MoonStar,
      title: 'Appearance',
      description: 'Switch between light and dark themes from the top navbar toggle',
      action: 'Learn More',
    },
  ]

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        <div className="space-y-4">
          {settings.map((setting, index) => {
            const IconComponent = setting.icon
            return (
              <Card
                key={index}
                className="p-6 border border-border rounded-2xl hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">
                        {setting.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{setting.description}</p>
                    </div>
                  </div>
                  <Button variant="outline">{setting.action}</Button>
                </div>
              </Card>
            )
          })}
        </div>

        <div className="mt-12">
          <h2 className="text-xl font-bold text-foreground mb-4">Danger Zone</h2>
          <Card className="p-6 border border-destructive/20 bg-destructive/5 rounded-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-1">Logout</h3>
                <p className="text-sm text-muted-foreground">
                  Sign out from your account on all devices
                </p>
              </div>
              <Button variant="outline" className="gap-2">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
