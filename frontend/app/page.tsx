'use client'

import Link from 'next/link'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function LandingPage() {
  const features = [
    {
      icon: Users,
      title: 'Group-First Expense Tracking',
      desc: 'Create groups for trips, roommates, teams, or events and keep every expense in one stream.',
    },
    {
      icon: Receipt,
      title: 'Flexible Splits',
      desc: 'Split equally, by percentage, or custom amounts with automatic per-member calculations.',
    },
    {
      icon: CreditCard,
      title: 'Fast Settlements',
      desc: 'Use optimized debtor-creditor paths and settle quickly with UPI or Razorpay payment flows.',
    },
    {
      icon: BarChart3,
      title: 'Insights You Can Use',
      desc: 'Get category and monthly charts to understand who spends what and where your money goes.',
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="sticky top-0 z-20 border-b border-border/80 bg-background/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-primary-foreground font-bold">₹</span>
            </div>
            <div>
              <p className="font-bold text-lg leading-none">PayZen</p>
              <p className="text-xs text-muted-foreground">Smart Expense Splitting</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost">Live Demo</Button>
            </Link>
            <Link href="/dashboard">
              <Button className="gap-2 rounded-xl">
                Start Splitting
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <section className="px-4 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="secondary" className="mb-5 rounded-full px-3 py-1">
                <Sparkles className="w-3.5 h-3.5" />
                Built for friends, roommates, and teams
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance mb-5">
                Split expenses smarter with your friends
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl mb-8">
                A clean, real-time expense workspace to track balances, settle up faster,
                and avoid awkward money conversations.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/dashboard">
                  <Button size="lg" className="rounded-xl gap-2">
                    Start Splitting
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="rounded-xl">
                  View Product Tour
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-secondary" />
                  No hidden charges
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-secondary" />
                  Secure payments
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-xl shadow-primary/10">
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="rounded-lg bg-accent/10 p-3">
                    <p className="text-xs text-muted-foreground">You Owe</p>
                    <p className="text-base font-semibold text-accent mt-1">₹2,450</p>
                  </div>
                  <div className="rounded-lg bg-secondary/10 p-3">
                    <p className="text-xs text-muted-foreground">You Are Owed</p>
                    <p className="text-base font-semibold text-secondary mt-1">₹3,200</p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-3">
                    <p className="text-xs text-muted-foreground">Group Total</p>
                    <p className="text-base font-semibold text-primary mt-1">₹8,750</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {[
                    'Goa Trip: Dhwani owes Rahul ₹300',
                    'Hostel Room: Priya owes Dhwani ₹150',
                    'Birthday Party: All balances settled',
                  ].map((item) => (
                    <div key={item} className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-10">Everything your group needs</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-10">How it works</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              ['1', 'Create group', 'Start with a group like Goa Trip, Hostel Room, or Birthday Party.'],
              ['2', 'Add expenses', 'Track who paid and split by equal, percentage, or custom amounts.'],
              ['3', 'Settle smartly', 'Use optimized settlement suggestions and pay directly through UPI.'],
            ].map(([num, title, desc]) => (
              <div key={title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold mb-4">
                  {num}
                </div>
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-16">
        <div className="mx-auto max-w-7xl rounded-3xl border border-primary/20 bg-gradient-to-r from-primary to-cyan-600 p-8 sm:p-12 text-primary-foreground shadow-lg">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Ready for stress-free group expenses?</h2>
            <p className="text-primary-foreground/90 mb-6">
              Start splitting smarter today with real-time balances and one-click settlements.
            </p>
            <Link href="/dashboard">
              <Button size="lg" variant="secondary" className="rounded-xl">
                Start Splitting
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p>PayZen © 2026. Split smarter, settle faster.</p>
          <p>Built for hackathon-ready demos</p>
        </div>
      </footer>
    </div>
  )
}
