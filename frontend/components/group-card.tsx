import Link from 'next/link'
import { Users, ArrowRight } from 'lucide-react'

interface GroupCardProps {
  id: string
  name: string
  membersCount: number
  totalExpenses: number
  userBalance: number
  status: 'owed' | 'owe' | 'settled'
}

export function GroupCard({
  id,
  name,
  membersCount,
  totalExpenses,
  userBalance,
  status,
}: GroupCardProps) {
  const statusColor = {
    owed: 'text-secondary',
    owe: 'text-accent',
    settled: 'text-muted-foreground',
  }

  const statusBg = {
    owed: 'bg-secondary/10',
    owe: 'bg-accent/10',
    settled: 'bg-muted',
  }

  return (
    <Link href={`/groups/${id}`}>
      <div className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all hover:border-primary hover:-translate-y-0.5 cursor-pointer group">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
              {name}
            </h3>
            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>{membersCount} members</span>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total Expenses</span>
            <span className="font-semibold text-foreground">₹{totalExpenses.toLocaleString()}</span>
          </div>
          <div className="h-px bg-border" />
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Your Balance</span>
            <div className={`font-bold ${statusColor[status]}`}>
              {status === 'owed' && `+₹${Math.abs(userBalance).toLocaleString()}`}
              {status === 'owe' && `-₹${Math.abs(userBalance).toLocaleString()}`}
              {status === 'settled' && 'Settled'}
            </div>
          </div>
        </div>

        <div
          className={`px-3 py-1 rounded-full text-xs font-medium w-fit ${statusBg[status]} ${statusColor[status]}`}
        >
          {status === 'owed' && 'You are owed money'}
          {status === 'owe' && 'You owe money'}
          {status === 'settled' && 'Settled'}
        </div>
      </div>
    </Link>
  )
}
