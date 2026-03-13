'use client'

import { AppLayout } from '@/components/layout'
import { Plus, CheckCircle } from 'lucide-react'

export default function ActivityPage() {
  const activities = [
    {
      id: 1,
      type: 'expense',
      description: 'Alex added an expense in Goa Trip',
      detail: 'Activities & water sports - ₹3,600',
      time: '2 hours ago',
      icon: Plus,
    },
    {
      id: 2,
      type: 'settlement',
      description: 'Priya paid Alex in Hostel Room',
      detail: 'Settlement payment - ₹2,000',
      time: '5 hours ago',
      icon: CheckCircle,
    },
    {
      id: 3,
      type: 'expense',
      description: 'Rahul added an expense in Goa Trip',
      detail: 'Dinner at beachside - ₹2,400',
      time: '1 day ago',
      icon: Plus,
    },
    {
      id: 4,
      type: 'expense',
      description: 'Dhwani added an expense in Birthday Party',
      detail: 'Cake & decorations - ₹1,800',
      time: '2 days ago',
      icon: Plus,
    },
    {
      id: 5,
      type: 'settlement',
      description: 'Alex paid Priya in Project Team Lunch',
      detail: 'Settlement payment - ₹450',
      time: '3 days ago',
      icon: CheckCircle,
    },
  ]

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Activity</h1>
          <p className="text-muted-foreground">Track all your expense and settlement activities</p>
        </div>

        <div className="space-y-4">
          {activities.map((activity, index) => {
            const IconComponent = activity.icon
            const iconColor = activity.type === 'expense' ? 'text-primary' : 'text-secondary'
            const bgColor = activity.type === 'expense' ? 'bg-primary/10' : 'bg-secondary/10'

            return (
              <div
                key={activity.id}
                className="flex gap-4"
              >
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-xl border border-border flex items-center justify-center ${bgColor}`}>
                    <IconComponent className={`w-5 h-5 ${iconColor}`} />
                  </div>
                  {index !== activities.length - 1 && (
                    <div className="w-1 h-12 bg-border mt-2" />
                  )}
                </div>

                <div className="flex-1 pt-3 pb-4">
                  <div className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-foreground">
                        {activity.description}
                      </h3>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                        {activity.time}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{activity.detail}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </AppLayout>
  )
}
