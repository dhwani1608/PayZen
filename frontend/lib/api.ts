'use client'

export interface SessionUser {
  id: string
  name: string
  email: string
  upiId: string
  createdAt: string
}

interface AuthResponse {
  token: string
  user: SessionUser
}

export interface GroupSummary {
  id: string
  name: string
  createdAt: string
  createdBy: string
  members: Array<{
    id: string
    name: string
    email: string
    upiId?: string
  }>
  membersCount?: number
  totalExpenses?: number
}

export interface ExpenseRecord {
  id: string
  description: string
  amount: number
  paidBy: {
    id: string
    name: string
  }
  splitType: 'equal' | 'percentage' | 'custom'
  createdAt: string
  participants: Array<{
    userId: string
    name: string
    amount: number
  }>
}

export interface SettlementRecord {
  id: string
  fromUserId: string
  from: string
  toUserId: string
  to: string
  amount: number
  status: 'pending' | 'completed'
  createdAt: string
}

export interface BalanceRecord {
  fromUserId: string
  from: string
  toUserId: string
  to: string
  amount: number
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'
const TOKEN_KEY = 'payzen.demo.token'
const USER_KEY = 'payzen.demo.user'

function readStoredSession(): AuthResponse | null {
  if (typeof window === 'undefined') {
    return null
  }

  const token = window.localStorage.getItem(TOKEN_KEY)
  const userJson = window.localStorage.getItem(USER_KEY)

  if (!token || !userJson) {
    return null
  }

  try {
    return {
      token,
      user: JSON.parse(userJson) as SessionUser,
    }
  } catch {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
    return null
  }
}

function storeSession(session: AuthResponse) {
  window.localStorage.setItem(TOKEN_KEY, session.token)
  window.localStorage.setItem(USER_KEY, JSON.stringify(session.user))
}

async function request<T>(path: string, init?: RequestInit, token?: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null
    throw new Error(payload?.message || 'Request failed')
  }

  return response.json() as Promise<T>
}

export async function ensureDemoSession(): Promise<AuthResponse> {
  const stored = readStoredSession()

  if (stored) {
    try {
      const user = await request<SessionUser>('/auth/me', { method: 'GET' }, stored.token)
      const refreshed = { token: stored.token, user }
      storeSession(refreshed)
      return refreshed
    } catch {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
    }
  }

  const session = await request<AuthResponse>('/auth/dev-login', {
    method: 'POST',
    body: JSON.stringify({}),
  })
  storeSession(session)
  return session
}

export async function getGroups(token: string) {
  return request<GroupSummary[]>('/groups', { method: 'GET' }, token)
}

export async function createGroup(token: string, name: string) {
  return request<GroupSummary>(
    '/groups',
    {
      method: 'POST',
      body: JSON.stringify({ name }),
    },
    token,
  )
}

export async function getGroup(token: string, groupId: string) {
  return request<GroupSummary>(`/groups/${groupId}`, { method: 'GET' }, token)
}

export async function getGroupExpenses(token: string, groupId: string) {
  return request<ExpenseRecord[]>(`/groups/${groupId}/expenses`, { method: 'GET' }, token)
}

export async function getGroupBalances(token: string, groupId: string) {
  return request<BalanceRecord[]>(`/groups/${groupId}/balances`, { method: 'GET' }, token)
}

export async function getGroupSettlements(token: string, groupId: string) {
  return request<SettlementRecord[]>(`/groups/${groupId}/settlements`, { method: 'GET' }, token)
}

export async function createExpense(
  token: string,
  payload: {
    groupId: string
    description: string
    amount: number
    paidBy: string
    splitType: 'equal' | 'percentage' | 'custom'
    participants: Array<{ userId: string; amount: number }>
  },
) {
  return request<ExpenseRecord>(
    '/expenses',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  )
}
