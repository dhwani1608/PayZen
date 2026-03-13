import 'dotenv/config'
import bcrypt from 'bcrypt'
import cors from 'cors'
import express from 'express'
import jwt from 'jsonwebtoken'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from './utils/prisma'
import { optimizeSettlements } from './utils/settlements'
import { signToken } from './utils/auth'

const app = express()
const port = Number(process.env.PORT || 4000)

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  }),
)
app.use(express.json())

type AuthenticatedRequest = express.Request & {
  user: {
    id: string
    email: string
    name: string
  }
}

const createGroupSchema = z.object({
  name: z.string().trim().min(2),
})

const createExpenseSchema = z.object({
  groupId: z.string().trim().min(1),
  description: z.string().trim().min(2),
  amount: z.number().positive(),
  paidBy: z.string().trim().min(1),
  splitType: z.enum(['equal', 'percentage', 'custom']),
  participants: z
    .array(
      z.object({
        userId: z.string().trim().min(1),
        amount: z.number().nonnegative(),
      }),
    )
    .min(1),
})

function authMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  const authHeader = req.headers.authorization
  const secret = process.env.JWT_SECRET

  if (!authHeader?.startsWith('Bearer ') || !secret) {
    res.status(401).json({ message: 'Authentication required' })
    return
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), secret) as { userId: string }
    prisma.user
      .findUnique({
        where: { id: payload.userId },
        select: { id: true, email: true, name: true },
      })
      .then((user) => {
        if (!user) {
          res.status(401).json({ message: 'User not found' })
          return
        }

        ;(req as AuthenticatedRequest).user = user
        next()
      })
      .catch(next)
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

async function ensureMembership(groupId: string, userId: string) {
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  })

  if (!membership) {
    throw new Error('You do not belong to this group')
  }
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/auth/dev-login', async (_req, res, next) => {
  try {
    const email = process.env.DEMO_USER_EMAIL || 'dhwani@payzen.dev'
    const password = process.env.DEMO_USER_PASSWORD || 'password123'
    const name = process.env.DEMO_USER_NAME || 'Dhwani'
    const upiId = process.env.DEMO_USER_UPI_ID || 'dhwani@upi'

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await prisma.user.upsert({
      where: { email },
      update: { name, upiId, password: hashedPassword },
      create: { name, email, upiId, password: hashedPassword },
    })

    res.json({
      token: signToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        upiId: user.upiId,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/auth/me', authMiddleware, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: (req as AuthenticatedRequest).user.id },
      select: {
        id: true,
        name: true,
        email: true,
        upiId: true,
        createdAt: true,
      },
    })

    res.json(user)
  } catch (error) {
    next(error)
  }
})

app.get('/api/groups', authMiddleware, async (req, res, next) => {
  try {
    const userId = (req as AuthenticatedRequest).user.id
    const groups = await prisma.group.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, upiId: true },
            },
          },
        },
        expenses: true,
      },
    })

    res.json(
      groups.map((group) => ({
        id: group.id,
        name: group.name,
        createdAt: group.createdAt,
        createdBy: group.createdBy,
        members: group.members.map((member) => member.user),
        membersCount: group.members.length,
        totalExpenses: group.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
      })),
    )
  } catch (error) {
    next(error)
  }
})

app.post('/api/groups', authMiddleware, async (req, res, next) => {
  try {
    const payload = createGroupSchema.parse(req.body)
    const userId = (req as AuthenticatedRequest).user.id

    const group = await prisma.group.create({
      data: {
        name: payload.name,
        createdBy: userId,
        members: {
          create: { userId },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, upiId: true },
            },
          },
        },
      },
    })

    res.status(201).json({
      id: group.id,
      name: group.name,
      createdAt: group.createdAt,
      createdBy: group.createdBy,
      members: group.members.map((member) => member.user),
      membersCount: group.members.length,
      totalExpenses: 0,
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/groups/:groupId', authMiddleware, async (req, res, next) => {
  try {
    await ensureMembership(req.params.groupId, (req as AuthenticatedRequest).user.id)

    const group = await prisma.group.findUnique({
      where: { id: req.params.groupId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, upiId: true },
            },
          },
        },
        expenses: true,
      },
    })

    if (!group) {
      res.status(404).json({ message: 'Group not found' })
      return
    }

    res.json({
      id: group.id,
      name: group.name,
      createdAt: group.createdAt,
      createdBy: group.createdBy,
      totalExpenses: group.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
      members: group.members.map((member) => member.user),
      membersCount: group.members.length,
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/groups/:groupId/expenses', authMiddleware, async (req, res, next) => {
  try {
    await ensureMembership(req.params.groupId, (req as AuthenticatedRequest).user.id)

    const expenses = await prisma.expense.findMany({
      where: { groupId: req.params.groupId },
      orderBy: { createdAt: 'desc' },
      include: {
        payer: {
          select: { id: true, name: true },
        },
        splits: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
      },
    })

    res.json(
      expenses.map((expense) => ({
        id: expense.id,
        description: expense.description,
        amount: Number(expense.amount),
        paidBy: expense.payer,
        splitType: expense.splitType,
        createdAt: expense.createdAt,
        participants: expense.splits.map((split) => ({
          userId: split.userId,
          name: split.user.name,
          amount: Number(split.amountOwed),
        })),
      })),
    )
  } catch (error) {
    next(error)
  }
})

app.post('/api/expenses', authMiddleware, async (req, res, next) => {
  try {
    const payload = createExpenseSchema.parse(req.body)
    const actorId = (req as AuthenticatedRequest).user.id
    await ensureMembership(payload.groupId, actorId)
    await ensureMembership(payload.groupId, payload.paidBy)

    const total = Number(
      payload.participants.reduce((sum, participant) => sum + participant.amount, 0).toFixed(2),
    )

    if (Math.abs(total - payload.amount) > 0.01) {
      res.status(400).json({ message: 'Participants total must match expense amount' })
      return
    }

    const expense = await prisma.expense.create({
      data: {
        groupId: payload.groupId,
        description: payload.description,
        amount: new Prisma.Decimal(payload.amount),
        paidBy: payload.paidBy,
        splitType: payload.splitType,
        splits: {
          create: payload.participants.map((participant) => ({
            userId: participant.userId,
            amountOwed: new Prisma.Decimal(participant.amount),
          })),
        },
      },
      include: {
        payer: {
          select: { id: true, name: true },
        },
        splits: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
      },
    })

    res.status(201).json({
      id: expense.id,
      description: expense.description,
      amount: Number(expense.amount),
      paidBy: expense.payer,
      splitType: expense.splitType,
      createdAt: expense.createdAt,
      participants: expense.splits.map((split) => ({
        userId: split.userId,
        name: split.user.name,
        amount: Number(split.amountOwed),
      })),
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/groups/:groupId/balances', authMiddleware, async (req, res, next) => {
  try {
    await ensureMembership(req.params.groupId, (req as AuthenticatedRequest).user.id)

    const group = await prisma.group.findUnique({
      where: { id: req.params.groupId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
        expenses: {
          include: {
            splits: true,
          },
        },
      },
    })

    if (!group) {
      res.status(404).json({ message: 'Group not found' })
      return
    }

    const balanceMap = new Map(
      group.members.map((member) => [
        member.userId,
        { userId: member.userId, name: member.user.name, balance: 0 },
      ]),
    )

    for (const expense of group.expenses) {
      const payer = balanceMap.get(expense.paidBy)
      if (payer) {
        payer.balance += Number(expense.amount)
      }

      for (const split of expense.splits) {
        const participant = balanceMap.get(split.userId)
        if (participant) {
          participant.balance -= Number(split.amountOwed)
        }
      }
    }

    res.json(optimizeSettlements(Array.from(balanceMap.values())))
  } catch (error) {
    next(error)
  }
})

app.get('/api/groups/:groupId/settlements', authMiddleware, async (req, res, next) => {
  try {
    await ensureMembership(req.params.groupId, (req as AuthenticatedRequest).user.id)

    const group = await prisma.group.findUnique({
      where: { id: req.params.groupId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
        expenses: {
          include: {
            splits: true,
          },
        },
      },
    })

    if (!group) {
      res.status(404).json({ message: 'Group not found' })
      return
    }

    const balanceMap = new Map(
      group.members.map((member) => [
        member.userId,
        { userId: member.userId, name: member.user.name, balance: 0 },
      ]),
    )

    for (const expense of group.expenses) {
      const payer = balanceMap.get(expense.paidBy)
      if (payer) {
        payer.balance += Number(expense.amount)
      }

      for (const split of expense.splits) {
        const participant = balanceMap.get(split.userId)
        if (participant) {
          participant.balance -= Number(split.amountOwed)
        }
      }
    }

    res.json(
      optimizeSettlements(Array.from(balanceMap.values())).map((settlement) => ({
        id: `${settlement.fromUserId}-${settlement.toUserId}`,
        ...settlement,
        status: 'pending',
        createdAt: new Date().toISOString(),
      })),
    )
  } catch (error) {
    next(error)
  }
})

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.issues[0]?.message || 'Invalid request' })
      return
    }

    if (error instanceof Error) {
      res.status(500).json({ message: error.message })
      return
    }

    res.status(500).json({ message: 'Unexpected server error' })
  },
)

async function start() {
  await prisma.$connect()
  app.listen(port, () => {
    console.log(`PayZen backend listening on http://localhost:${port}`)
  })
}

start().catch(async (error) => {
  console.error(error)
  await prisma.$disconnect()
  process.exit(1)
})
