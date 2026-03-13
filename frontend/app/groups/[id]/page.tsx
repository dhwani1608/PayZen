'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import {
  DollarSign,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react'
import { AppLayout } from '@/components/layout'
import { SummaryCard } from '@/components/summary-card'
import { ExpenseCard } from '@/components/expense-card'
import { BalanceList } from '@/components/balance-list'
import { SettlementList } from '@/components/settlement-list'
import { AddExpenseModal } from '@/components/add-expense-modal'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  createExpense,
  ensureDemoSession,
  getGroup,
  getGroupBalances,
  getGroupExpenses,
  getGroupSettlements,
  GroupSummary,
  BalanceRecord,
  ExpenseRecord,
  SettlementRecord,
  SessionUser,
} from '@/lib/api'
import { formatDateLabel } from '@/lib/format'

export default function GroupDetailsPage() {
  const params = useParams()
  const groupId = params.id as string
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)
  const [group, setGroup] = useState<GroupSummary | null>(null)
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([])
  const [balances, setBalances] = useState<BalanceRecord[]>([])
  const [settlements, setSettlements] = useState<SettlementRecord[]>([])
  const [user, setUser] = useState<SessionUser | null>(null)
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadGroup = async () => {
    try {
      setLoading(true)
      setError('')

      const session = await ensureDemoSession()
      setUser(session.user)
      setToken(session.token)

      const [groupData, expenseData, balanceData, settlementData] = await Promise.all([
        getGroup(session.token, groupId),
        getGroupExpenses(session.token, groupId),
        getGroupBalances(session.token, groupId),
        getGroupSettlements(session.token, groupId),
      ])

      setGroup(groupData)
      setExpenses(expenseData)
      setBalances(balanceData)
      setSettlements(settlementData)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load group')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!groupId) {
      return
    }

    void loadGroup()
  }, [groupId])

  const yourBalance = balances.reduce((total, balance) => {
    if (!user) {
      return total
    }

    if (balance.toUserId === user.id) {
      return total + balance.amount
    }

    if (balance.fromUserId === user.id) {
      return total - balance.amount
    }

    return total
  }, 0)

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">{group?.name || 'Group'}</h1>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>{group?.members.length || 0} members</span>
            </div>
          </div>
          <Button
            onClick={() => setIsAddExpenseOpen(true)}
            className="gap-2 rounded-xl"
            disabled={!group}
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </Button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <SummaryCard
            title="Total Expenses"
            amount={group?.totalExpenses || 0}
            icon={<DollarSign className="w-6 h-6" />}
            color="primary"
          />
          <SummaryCard
            title="You Owe"
            amount={Math.abs(Math.min(yourBalance, 0))}
            icon={<TrendingDown className="w-6 h-6" />}
            color="accent"
          />
          <SummaryCard
            title="You Are Owed"
            amount={Math.max(yourBalance, 0)}
            icon={<TrendingUp className="w-6 h-6" />}
            color="secondary"
          />
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-sm">
          <Tabs defaultValue="expenses" className="p-6">
            <TabsList className="mb-6 rounded-xl">
              <TabsTrigger value="expenses">Expenses</TabsTrigger>
              <TabsTrigger value="balances">Balances</TabsTrigger>
              <TabsTrigger value="settlements">Settlements</TabsTrigger>
            </TabsList>

            <TabsContent value="expenses" className="space-y-3">
              {loading ? (
                <p className="text-sm text-muted-foreground">Loading expenses...</p>
              ) : expenses.length === 0 ? (
                <p className="text-sm text-muted-foreground">No expenses in this group yet.</p>
              ) : (
                expenses.map((expense) => (
                  <ExpenseCard
                    key={expense.id}
                    description={expense.description}
                    amount={expense.amount}
                    paidBy={expense.paidBy.name}
                    date={formatDateLabel(expense.createdAt)}
                  />
                ))
              )}
            </TabsContent>

            <TabsContent value="balances">
              <BalanceList balances={balances} />
            </TabsContent>

            <TabsContent value="settlements" className="space-y-3">
              <div className="mb-3 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm text-primary flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Optimized settlements are generated from the current Prisma data in Postgres.
              </div>
              <SettlementList settlements={settlements} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        groupMembers={group?.members || []}
        onAdd={async (payload) => {
          if (!token || !group) {
            return
          }

          await createExpense(token, {
            groupId: group.id,
            description: payload.description,
            amount: payload.amount,
            paidBy: payload.paidBy,
            splitType: payload.splitType,
            participants: payload.participants.map((participant) => ({
              userId: participant.userId,
              amount: participant.amount,
            })),
          })

          await loadGroup()
        }}
      />
    </AppLayout>
  )
}
