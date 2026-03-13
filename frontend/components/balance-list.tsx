import { ArrowRight } from 'lucide-react'

interface BalanceItem {
  from: string
  to: string
  amount: number
}

interface BalanceListProps {
  balances: BalanceItem[]
}

export function BalanceList({ balances }: BalanceListProps) {
  return (
    <div className="space-y-3">
      {balances.length === 0 ? (
        <div className="text-center py-8 rounded-xl border border-border bg-muted/30">
          <p className="text-muted-foreground">All settled up.</p>
        </div>
      ) : (
        balances.map((balance, index) => (
          <div
            key={index}
            className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className="text-sm">
                <p className="font-semibold text-foreground">{balance.from}</p>
                <p className="text-xs text-muted-foreground">owes</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <div className="text-sm">
                <p className="font-semibold text-foreground">{balance.to}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-accent">₹{balance.amount.toLocaleString()}</p>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
