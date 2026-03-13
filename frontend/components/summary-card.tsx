import { ArrowUpRight, ArrowDownLeft } from 'lucide-react'

interface SummaryCardProps {
  title: string
  amount: number | string
  icon: React.ReactNode
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  color?: 'primary' | 'secondary' | 'accent'
}

export function SummaryCard({
  title,
  amount,
  icon,
  trend = 'neutral',
  trendValue,
  color = 'primary',
}: SummaryCardProps) {
  const colorMap = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    accent: 'bg-accent/10 text-accent',
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-3xl font-bold text-foreground mt-2">
            {typeof amount === 'number' ? `₹${amount.toLocaleString()}` : amount}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
          {icon}
        </div>
      </div>

      {trendValue && (
        <div className="flex items-center gap-2 text-sm">
          {trend === 'up' && (
            <>
              <ArrowUpRight className="w-4 h-4 text-secondary" />
              <span className="text-secondary font-medium">{trendValue}</span>
            </>
          )}
          {trend === 'down' && (
            <>
              <ArrowDownLeft className="w-4 h-4 text-accent" />
              <span className="text-accent font-medium">{trendValue}</span>
            </>
          )}
        </div>
      )}
    </div>
  )
}
