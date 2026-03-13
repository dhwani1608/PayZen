import { Trash2 } from 'lucide-react'

interface ExpenseCardProps {
  description: string
  amount: number
  paidBy: string
  date: string
  category?: string
  onDelete?: () => void
}

export function ExpenseCard({
  description,
  amount,
  paidBy,
  date,
  category,
  onDelete,
}: ExpenseCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all">
      <div className="flex items-center gap-4 flex-1">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center font-bold text-primary">
          {description.charAt(0)}
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-foreground">{description}</h4>
          <p className="text-sm text-muted-foreground">
            Paid by {paidBy} • {date}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-lg font-bold text-foreground">₹{amount.toLocaleString()}</p>
        {category && <p className="text-xs text-primary">{category}</p>}
      </div>
      {onDelete && (
        <button
          onClick={onDelete}
          className="ml-4 p-2 text-muted-foreground hover:text-destructive transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
