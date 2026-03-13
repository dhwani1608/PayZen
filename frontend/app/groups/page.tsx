'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Plus, Search } from 'lucide-react'
import { AppLayout } from '@/components/layout'
import { GroupCard } from '@/components/group-card'
import { Button } from '@/components/ui/button'
import {
  BalanceRecord,
  createGroup,
  ensureDemoSession,
  getGroupBalances,
  getGroups,
  GroupSummary,
  SessionUser,
} from '@/lib/api'

export default function GroupsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [groups, setGroups] = useState<GroupSummary[]>([])
  const [groupBalances, setGroupBalances] = useState<Record<string, BalanceRecord[]>>({})
  const [user, setUser] = useState<SessionUser | null>(null)
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadGroups = async () => {
    try {
      setLoading(true)
      setError('')

      const session = await ensureDemoSession()
      setUser(session.user)
      setToken(session.token)

      const groupList = await getGroups(session.token)
      setGroups(groupList)

      const balances = await Promise.all(
        groupList.map(async (group) => ({
          groupId: group.id,
          balances: await getGroupBalances(session.token, group.id),
        })),
      )

      setGroupBalances(
        Object.fromEntries(balances.map((entry) => [entry.groupId, entry.balances])),
      )
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load groups')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadGroups()
  }, [])

  const filteredGroups = useMemo(
    () =>
      groups.filter((group) =>
        group.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [groups, searchQuery],
  )

  const firstGroup = filteredGroups[0] || groups[0]

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Groups</h1>
            <p className="text-muted-foreground">Real groups loaded from your local Postgres instance</p>
          </div>
          <Button
            className="gap-2 rounded-xl"
            onClick={async () => {
              if (!token) {
                return
              }

              const name = window.prompt('Group name')
              if (!name?.trim()) {
                return
              }

              await createGroup(token, name.trim())
              await loadGroups()
            }}
          >
            <Plus className="w-4 h-4" />
            New Group
          </Button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mb-8">
          <div className="flex items-center gap-2 bg-muted rounded-xl px-4 py-3 max-w-md">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search groups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none flex-1 text-foreground placeholder-muted-foreground"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading groups...</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGroups.map((group) => {
              const balance = (groupBalances[group.id] || []).reduce((total, item) => {
                if (!user) {
                  return total
                }

                if (item.toUserId === user.id) {
                  return total + item.amount
                }

                if (item.fromUserId === user.id) {
                  return total - item.amount
                }

                return total
              }, 0)

              const status: 'owed' | 'owe' | 'settled' =
                balance > 0.01 ? 'owed' : balance < -0.01 ? 'owe' : 'settled'

              return (
                <GroupCard
                  key={group.id}
                  id={group.id}
                  name={group.name}
                  membersCount={group.membersCount || group.members.length}
                  totalExpenses={group.totalExpenses || 0}
                  userBalance={balance}
                  status={status}
                />
              )
            })}
          </div>
        )}

        {!loading && filteredGroups.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No groups found</p>
            <Button
              onClick={async () => {
                if (!token) {
                  return
                }

                await createGroup(token, 'Weekend Split')
                await loadGroups()
              }}
            >
              Create Your First Group
            </Button>
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-border bg-card p-5 flex items-center justify-between">
          <div>
            <p className="font-semibold">Need faster settlements?</p>
            <p className="text-sm text-muted-foreground">Open any real group and review the optimized balance graph.</p>
          </div>
          <Link href={firstGroup ? `/groups/${firstGroup.id}` : '/dashboard'}>
            <Button variant="outline" className="gap-2 rounded-xl">
              Open Group
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  )
}
