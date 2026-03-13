'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  DollarSign,
  Plus,
  TrendingDown,
  TrendingUp,
  WalletCards,
} from 'lucide-react'
import { AppLayout } from '@/components/layout'
import { SummaryCard } from '@/components/summary-card'
import { ExpenseCard } from '@/components/expense-card'
import { AddExpenseModal } from '@/components/add-expense-modal'
import { Button } from '@/components/ui/button'
import {
  BalanceRecord,
  createExpense,
  ensureDemoSession,
  ExpenseRecord,
  getGroupBalances,
  getGroupExpenses,
  getGroups,
  GroupSummary,
  SessionUser,
} from '@/lib/api'
import { formatDateLabel } from '@/lib/format'

export default function DashboardPage() {
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)
  const [user, setUser] = useState<SessionUser | null>(null)
  const [token, setToken] = useState('')
  const [groups, setGroups] = useState<GroupSummary[]>([])
  const [expenses, setExpenses] = useState<Array<ExpenseRecord & { groupName: string }>>([])
  const [balances, setBalances] = useState<BalanceRecord[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const session = await ensureDemoSession()
      setUser(session.user)
      setToken(session.token)

      const groupList = await getGroups(session.token)
      setGroups(groupList)

      const perGroup = await Promise.all(
        groupList.map(async (group) => {
          const [groupExpenses, groupBalances] = await Promise.all([
            getGroupExpenses(session.token, group.id),
            getGroupBalances(session.token, group.id),
          ])

          return {
            group,
            groupExpenses,
            groupBalances,
          }
        }),
      )

      setExpenses(
        perGroup
          .flatMap(({ group, groupExpenses }) =>
            groupExpenses.map((expense) => ({
              ...expense,
              groupName: group.name,
            })),
          )
          .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()),
      )

      setBalances(perGroup.flatMap(({ groupBalances }) => groupBalances))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  const firstGroup = groups[0]
  const groupMembers = firstGroup?.members ?? []

  const summary = balances.reduce(
    (acc, balance) => {
      if (!user) {
        return acc
      }

      if (balance.fromUserId === user.id) {
        acc.owe += balance.amount
      }

      if (balance.toUserId === user.id) {
        acc.owed += balance.amount
      }

      return acc
    },
    { owe: 0, owed: 0 },
  )

  const totalExpenses = groups.reduce((sum, group) => sum + (group.totalExpenses || 0), 0)

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Live Postgres data for your groups, expenses, and settlements
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => setIsAddExpenseOpen(true)}
              className="gap-2 rounded-xl"
              disabled={!firstGroup}
            >
              <Plus className="w-4 h-4" />
              Add Expense
            </Button>
            <Link href="/groups">
              <Button variant="outline" className="gap-2 rounded-xl">
                <WalletCards className="w-4 h-4" />
                Create Group
              </Button>
            </Link>
            <Link href={firstGroup ? `/groups/${firstGroup.id}` : '/groups'}>
              <Button variant="outline" className="gap-2 rounded-xl">
                Settle Up
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <SummaryCard
            title="You Owe"
            amount={summary.owe}
            icon={<TrendingDown className="w-6 h-6" />}
            color="accent"
            trend="down"
            trendValue="Pending across all groups"
          />
          <SummaryCard
            title="You Are Owed"
            amount={summary.owed}
            icon={<TrendingUp className="w-6 h-6" />}
            color="secondary"
            trend="up"
            trendValue="Incoming settlements"
          />
          <SummaryCard
            title="Total Expenses"
            amount={totalExpenses}
            icon={<DollarSign className="w-6 h-6" />}
            color="primary"
            trend="up"
            trendValue={`${groups.length} active groups`}
          />
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-foreground mb-4">Recent Activity</h2>

          {loading ? (
            <p className="text-sm text-muted-foreground">Loading dashboard data...</p>
          ) : expenses.length === 0 ? (
            <p className="text-sm text-muted-foreground">No expenses yet. Seed the demo or add your first expense.</p>
          ) : (
            <div className="space-y-3">
              {expenses.slice(0, 5).map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  description={expense.description}
                  amount={expense.amount}
                  paidBy={expense.paidBy.name}
                  date={`${formatDateLabel(expense.createdAt)} in ${expense.groupName}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        groupMembers={groupMembers}
        onAdd={async (payload) => {
          if (!token || !firstGroup) {
            return
          }

          await createExpense(token, {
            groupId: firstGroup.id,
            description: payload.description,
            amount: payload.amount,
            paidBy: payload.paidBy,
            splitType: payload.splitType,
            participants: payload.participants.map((participant) => ({
              userId: participant.userId,
              amount: participant.amount,
            })),
          })

          await loadDashboard()
        }}
      />
    </AppLayout>
  )
}
