'use client'

import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'

type SplitType = 'equal' | 'percentage' | 'custom'

interface GroupMemberOption {
  id: string
  name: string
}

interface ParticipantSplit {
  id: string
  name: string
  enabled: boolean
  amount: number
  percentage: number
}

interface AddExpensePayload {
  description: string
  amount: number
  paidBy: string
  splitType: SplitType
  participants: Array<{ userId: string; name: string; amount: number }>
}

interface AddExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd?: (expense: AddExpensePayload) => void
  groupMembers?: GroupMemberOption[]
}

export function AddExpenseModal({
  isOpen,
  onClose,
  onAdd,
  groupMembers = [],
}: AddExpenseModalProps) {
  const baseParticipants = useMemo(
    () =>
      groupMembers.map((member) => ({
        id: member.id,
        name: member.name,
        enabled: true,
        amount: 0,
        percentage: 0,
      })),
    [groupMembers],
  )

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    paidBy: groupMembers[0]?.id ?? '',
    splitType: 'equal' as SplitType,
  })
  const [participants, setParticipants] = useState<ParticipantSplit[]>(baseParticipants)

  useEffect(() => {
    if (!isOpen) return
    setFormData({
      description: '',
      amount: '',
      paidBy: groupMembers[0]?.id ?? '',
      splitType: 'equal',
    })
    setParticipants(baseParticipants)
  }, [baseParticipants, groupMembers, isOpen])

  const amountValue = Number(formData.amount || 0)
  const activeParticipants = participants.filter((participant) => participant.enabled)
  const safeActiveCount = Math.max(activeParticipants.length, 1)

  const computedParticipants = useMemo(() => {
    if (!activeParticipants.length) return []

    if (formData.splitType === 'equal') {
      const equalAmount = amountValue / safeActiveCount
      return activeParticipants.map((participant) => ({
        ...participant,
        amount: equalAmount,
      }))
    }

    if (formData.splitType === 'percentage') {
      return activeParticipants.map((participant) => ({
        ...participant,
        amount: (amountValue * participant.percentage) / 100,
      }))
    }

    return activeParticipants
  }, [activeParticipants, amountValue, formData.splitType, safeActiveCount])

  const splitTotal = computedParticipants.reduce((sum, participant) => sum + participant.amount, 0)
  const splitDifference = amountValue - splitTotal
  const percentageTotal = activeParticipants.reduce((sum, participant) => sum + participant.percentage, 0)

  const updateParticipant = (memberId: string, patch: Partial<ParticipantSplit>) => {
    setParticipants((prev) =>
      prev.map((participant) =>
        participant.id === memberId ? { ...participant, ...patch } : participant,
      ),
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeParticipants.length) return

    onAdd?.({
      description: formData.description,
      amount: amountValue,
      paidBy: formData.paidBy,
      splitType: formData.splitType,
      participants: computedParticipants.map((participant) => ({
        userId: participant.id,
        name: participant.name,
        amount: Number(participant.amount.toFixed(2)),
      })),
    })
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
          <DialogDescription>
            Split equally, by percentage, or custom amount and preview totals instantly.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expense-title">Expense title</Label>
              <Input
                id="expense-title"
                value={formData.description}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, description: event.target.value }))
                }
                placeholder="Dinner at restaurant"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expense-amount">Amount</Label>
              <Input
                id="expense-amount"
                type="number"
                min="0"
                value={formData.amount}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, amount: event.target.value }))
                }
                placeholder="1200"
                required
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Paid by</Label>
              <Select
                value={formData.paidBy}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, paidBy: value }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select payer" />
                </SelectTrigger>
                <SelectContent>
                  {groupMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Split type</Label>
              <Select
                value={formData.splitType}
                onValueChange={(value: SplitType) =>
                  setFormData((prev) => ({ ...prev, splitType: value }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select split type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="equal">Equal</SelectItem>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <p className="font-medium">Participants</p>
              <Badge variant="outline">{activeParticipants.length} selected</Badge>
            </div>

            <div className="space-y-3">
              {groupMembers.map((member) => (
                <div
                  key={member.id}
                  className="grid grid-cols-[auto,1fr,120px] items-center gap-3 rounded-lg border border-border/80 p-3"
                >
                  <Checkbox
                    checked={participants.find((participant) => participant.id === member.id)?.enabled}
                    onCheckedChange={(checked) =>
                      updateParticipant(member.id, { enabled: checked === true })
                    }
                  />
                  <p className="text-sm font-medium">{member.name}</p>

                  {formData.splitType === 'percentage' && (
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={participants.find((participant) => participant.id === member.id)?.percentage ?? 0}
                      onChange={(event) =>
                        updateParticipant(member.id, { percentage: Number(event.target.value) })
                      }
                      disabled={!participants.find((participant) => participant.id === member.id)?.enabled}
                      placeholder="%"
                    />
                  )}

                  {formData.splitType === 'custom' && (
                    <Input
                      type="number"
                      min="0"
                      value={participants.find((participant) => participant.id === member.id)?.amount ?? 0}
                      onChange={(event) =>
                        updateParticipant(member.id, { amount: Number(event.target.value) })
                      }
                      disabled={!participants.find((participant) => participant.id === member.id)?.enabled}
                      placeholder="Amount"
                    />
                  )}

                  {formData.splitType === 'equal' && (
                    <p className="text-sm text-right text-muted-foreground">
                      ₹{(amountValue / safeActiveCount).toFixed(2)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-muted/60 border border-border p-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total amount</span>
              <span className="font-semibold">₹{amountValue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Split total</span>
              <span className="font-semibold">₹{splitTotal.toFixed(2)}</span>
            </div>
            {formData.splitType === 'percentage' && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Percentage total</span>
                <span className="font-semibold">{percentageTotal.toFixed(0)}%</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-2">
              <span className="text-muted-foreground">Difference</span>
              <span
                className={
                  Math.abs(splitDifference) < 0.01
                    ? 'text-secondary font-semibold'
                    : 'text-accent font-semibold'
                }
              >
                ₹{splitDifference.toFixed(2)}
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !formData.description ||
                !amountValue ||
                activeParticipants.length === 0 ||
                (formData.splitType === 'percentage' && Math.abs(percentageTotal - 100) > 0.01) ||
                Math.abs(splitDifference) > 0.01
              }
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
