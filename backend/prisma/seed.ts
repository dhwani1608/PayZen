import bcrypt from 'bcrypt'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash(process.env.DEMO_USER_PASSWORD || 'password123', 10)

  const users = await Promise.all(
    [
      { name: 'Dhwani', email: 'dhwani@payzen.dev', upiId: 'dhwani@upi' },
      { name: 'Priya', email: 'priya@payzen.dev', upiId: 'priya@upi' },
      { name: 'Rahul', email: 'rahul@payzen.dev', upiId: 'rahul@upi' },
      { name: 'Alex', email: 'alex@payzen.dev', upiId: 'alex@upi' },
    ].map((user) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: { ...user, password },
        create: { ...user, password },
      }),
    ),
  )

  const [dhwani, priya, rahul, alex] = users

  await prisma.group.deleteMany({
    where: { createdBy: dhwani.id },
  })

  const goa = await prisma.group.create({
    data: {
      name: 'Goa Trip',
      createdBy: dhwani.id,
      members: {
        create: [
          { userId: dhwani.id },
          { userId: priya.id },
          { userId: rahul.id },
          { userId: alex.id },
        ],
      },
    },
  })

  const flat = await prisma.group.create({
    data: {
      name: 'Apartment Setup',
      createdBy: dhwani.id,
      members: {
        create: [
          { userId: dhwani.id },
          { userId: priya.id },
          { userId: rahul.id },
        ],
      },
    },
  })

  await prisma.expense.create({
    data: {
      groupId: goa.id,
      description: 'Beach resort booking',
      amount: 12000,
      paidBy: priya.id,
      splitType: 'equal',
      splits: {
        create: [
          { userId: dhwani.id, amountOwed: 3000 },
          { userId: priya.id, amountOwed: 3000 },
          { userId: rahul.id, amountOwed: 3000 },
          { userId: alex.id, amountOwed: 3000 },
        ],
      },
    },
  })

  await prisma.expense.create({
    data: {
      groupId: goa.id,
      description: 'Scooter rental',
      amount: 2400,
      paidBy: dhwani.id,
      splitType: 'equal',
      splits: {
        create: [
          { userId: dhwani.id, amountOwed: 600 },
          { userId: priya.id, amountOwed: 600 },
          { userId: rahul.id, amountOwed: 600 },
          { userId: alex.id, amountOwed: 600 },
        ],
      },
    },
  })

  await prisma.expense.create({
    data: {
      groupId: flat.id,
      description: 'Monthly groceries',
      amount: 3600,
      paidBy: dhwani.id,
      splitType: 'equal',
      splits: {
        create: [
          { userId: dhwani.id, amountOwed: 1200 },
          { userId: priya.id, amountOwed: 1200 },
          { userId: rahul.id, amountOwed: 1200 },
        ],
      },
    },
  })
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
