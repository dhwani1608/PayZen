import { ArrowRightLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SettlementItem {
  from: string
  to: string
  amount: number
}

interface SettlementListProps {
  settlements: SettlementItem[]
}

export function SettlementList({ settlements }: SettlementListProps) {
  if (!settlements.length) {
    return (
      <div className="rounded-xl border border-border bg-muted/40 p-8 text-center">
        <p className="text-muted-foreground">No pending settlements. Everything is clear.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {settlements.map((settlement) => (
        <div
          key={`${settlement.from}-${settlement.to}-${settlement.amount}`}
          className="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3 text-sm">
            <p className="font-semibold text-foreground">{settlement.from}</p>
            <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
            <p className="font-semibold text-foreground">{settlement.to}</p>
            <p className="text-accent font-semibold sm:ml-3">₹{settlement.amount.toLocaleString()}</p>
          </div>

          <Button className="rounded-lg">Pay Now</Button>
        </div>
      ))}
    </div>
  )
}
