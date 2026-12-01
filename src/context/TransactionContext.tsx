import { createContext, useContext, useState, useEffect, ReactContext } from 'react'
import { v4 as uuidv4 } from 'uuid'

export interface SplitParticipant {
  id: string
  name: string
  upiId: string
  amount: number
  paidBy: string // Who originally paid
  settled: boolean
}

export interface GroupExpense {
  id: string
  title: string
  description: string
  totalAmount: number
  payer: string // User who initiated
  participants: SplitParticipant[]
  category: TransactionCategory
  createdAt: Date
  settledAt?: Date
}

export interface TransactionContextType {
  groupExpenses: GroupExpense[]
  addGroupExpense: (expense: Omit<GroupExpense, 'id' | 'createdAt'>) => GroupExpense
  updateGroupExpense: (expenseId: string, updates: Partial<GroupExpense>) => GroupExpense
  settleExpense: (expenseId: string, participantId: string) => void
  removeGroupExpense: (expenseId: string) => void
  getSettlementSummary: () => {
    totalOwed: number
    totalSettled: number
    pendingSettlements: SplitParticipant[]
  }
}

const initialExpenses: GroupExpense[] = []

export const TransactionContext = createContext<TransactionContextType | null>(null)

export const useTransactionContext = (): TransactionContextType => {
  const context = useContext(TransactionContext)
  if (!context) {
    throw new Error('useTransactionContext must be used within a TransactionContextProvider')
  }
  return context
}

export const TransactionContextProvider: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  const [groupExpenses, setGroupExpenses] = useState<GroupExpense[]>(initialExpenses)

  const addGroupExpense = (expense: Omit<GroupExpense, 'id' | 'createdAt'>) => {
    const newExpense: GroupExpense = {
      ...expense,
      id: uuidv4(),
      createdAt: new Date(),
    }
    setGroupExpenses(prev => [newExpense, ...prev])
    return newExpense
  }

  const updateGroupExpense = (expenseId: string, updates: Partial<GroupExpense>) => {
    setGroupExpenses(prev =>
      prev.map(expense =>
        expense.id === expenseId ? { ...expense, ...updates } : expense
      )
    )
  }

  const settleExpense = (expenseId: string, participantId: string) => {
    setGroupExpenses(prev =>
      prev.map(expense => {
        const participantIndex = expense.participants.findIndex(p => p.id === participantId)
        if (participantIndex === -1) return expense

        const participant = expense.participants[participantIndex]
        const newParticipants = [...expense.participants]
        newParticipants[participantIndex] = {
          ...participant,
          settled: true,
        }

        // Check if all participants are settled
        const allSettled = newParticipants.every(p => p.settled)
        let settledAt = expense.settledAt
        if (allSettled && !expense.settledAt) {
          settledAt = new Date()
        }

        return {
          ...expense,
          participants: newParticipants,
          settledAt,
        }
      })
    )
  }

  const removeGroupExpense = (expenseId: string) => {
    setGroupExpenses(prev => prev.filter(expense => expense.id !== expenseId))
  }

  const getSettlementSummary = () => {
    let totalOwed = 0
    let totalSettled = 0
    const pendingSettlements: SplitParticipant[] = []

    groupExpenses.forEach(expense => {
      expense.participants.forEach(participant => {
        totalOwed += participant.amount
        if (participant.settled) {
          totalSettled += participant.amount
        } else {
          pendingSettlements.push(participant)
        }
      })
    })

    return {
      totalOwed,
      totalSettled,
      pendingSettlements,
    }
  }

  return (
    <TransactionContext.Provider value={{
      groupExpenses,
      addGroupExpense,
      updateGroupExpense,
      settleExpense,
      removeGroupExpense,
      getSettlementSummary,
    }}>
      {children}
    </TransactionContext.Provider>
  )
}