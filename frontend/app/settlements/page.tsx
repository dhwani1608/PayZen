'use client'

import { AppLayout } from '@/components/layout'
import { SettlementList } from '@/components/settlement-list'
import { Card } from '@/components/ui/card'

export default function SettlementPage() {
  const settlements = [
    { from: 'Dhwani', to: 'Rahul', amount: 300 },
    { from: 'Priya', to: 'Dhwani', amount: 150 },
    { from: 'Rahul', to: 'Ananya', amount: 550 },
  ]

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Suggested Settlements</h1>
          <p className="text-muted-foreground">
            Optimized transactions to clear all pending balances with minimum payments.
          </p>
        </div>

        <Card className="p-6">
          <SettlementList settlements={settlements} />
        </Card>
      </div>
    </AppLayout>
  )
}
