import React, { useState, useEffect } from "react";
import { useWallet } from "../context/WalletContext";
import { useAuth } from "../context/AuthContext";
import { upiApi, groupApi } from "../api/mockApi";
import {
  Loader2,
  Shield,
  AlertCircle,
  CheckCircle,
  Clock,
  Calendar,
  Users,
  Music,
} from "lucide-react";

interface SplitParticipant {
  id: string
  name: string
  upiId: string
  amount: number
  paidBy: string
  settled: boolean
}

interface GroupExpense {
  id: string
  title: string
  description: string
  totalAmount: number
  payer: string
  participants: SplitParticipant[]
  category: string
  createdAt: Date
  settledAt?: Date
}

export const GroupExpense: React.FC = () => {
  const { balance, addTransaction, addAuditLog } = useWallet()
  const { user } = useAuth()

  const [expenses, setExpenses] = useState<GroupExpense[]>([])
  const [newExpense, setNewExpense] = useState<GroupExpense | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [loading, setLoading] = useState(false)

  // Load expenses on mount
  useEffect(() => {
    groupApi.getGroupExpenses().then(setExpenses)
  }, [])

  const handleChange = (e: React.ChangeEvent) => {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    const { name, value } = target
    setNewExpense(prev => ({
      ...(prev || {} as GroupExpense),
      [name]: value as any,
    }))
  }

  const createExpense = async () => {
    if (!newExpense?.title || newExpense.totalAmount <= 0 || newExpense.participants.length < 2) return

    setLoading(true)

    try {
      const result = await groupApi.addGroupExpense({
        title: newExpense.title,
        description: newExpense.description || "",
        totalAmount: newExpense.totalAmount,
        payer: newExpense.payer,
        participants: newExpense.participants,
        category: newExpense.category,
      })

      if (result.success) {
        setExpenses(prev => [result.expense, ...prev])
        addAuditLog({
          action: "setting_changed",
          message: `Created group expense: ${result.expense.title} (₹${result.expense.totalAmount})`,
        })
        setShowCreate(false)
        setNewExpense(null)
      }
    } catch (err) {
      console.error("Create group expense failed:", err)
    } finally {
      setLoading(false)
    }
  }

  const settleExpense = async (expenseId: string, participantId: string) => {
    setLoading(true)

    try {
      const result = await groupApi.settleExpense(expenseId, participantId)

      if (result.success && result.expense) {
        setExpenses(prev => prev.map(e => e.id === expenseId ? result.expense! : e))
        addAuditLog({
          action: "setting_changed",
          message: `Settled expense: ${result.expense.title}`,
        })
      }
    } catch (err) {
      console.error("Settle expense failed:", err)
    } finally {
      setLoading(false)
    }
  }

  const getOwedAmount = (expense: GroupExpense, participantId: string): number => {
    const participant = expense.participants.find(p => p.id === participantId)
    if (!participant) return 0
    const theirShare = expense.totalAmount / expense.participants.length
    return participant.settled ? 0 : theirShare - (participant.amount || 0)
  }

  const getSettleUpSuggestions = (expense: GroupExpense) => {
    const suggestions: { to: string; from: string; amount: number }[] = []
    const settledParticipants = expense.participants.filter(p => p.settled)
    const unsettledParticipants = expense.participants.filter(p => !p.settled)

    if (settledParticipants.length === expense.participants.length) {
      return [{ label: "All settled!", status: "success" }]
    }

    unsettledParticipants.forEach(unsettled => {
      settledParticipants.forEach(settled => {
        const owed = getOwedAmount(expense, settled.id)
        if (owed > 0) {
          suggestions.push({
            to: settled.name,
            from: unsettled.name,
            amount: Math.round(owed),
          })
        }
      })
    })

    return suggestions.length > 0 ? suggestions : [{ label: "No suggestions yet", status: "neutral" }]
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">

          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Group Expenses
          </h1>

          {/* Create Expense Form */}
          {showCreate && newExpense && (
            <div className="bg-white rounded-lg p-6 mb-6 shadow-sm border border-border/50">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Create Group Expense
              </h3>

              <form
                onSubmit={e => {
                  e.preventDefault()
                  createExpense()
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expense Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={newExpense?.title || ""}
                    onChange={handleChange}
                    placeholder="e.g., Weekend Trip"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    name="description"
                    rows={2}
                    value={newExpense?.description || ""}
                    onChange={handleChange}
                    placeholder="e.g., Group lunch and activities"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Amount (₹)
                  </label>
                  <input
                    type="number"
                    name="totalAmount"
                    min="1"
                    value={newExpense?.totalAmount || ""}
                    onChange={handleChange}
                    placeholder="e.g., 3200"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payer (who paid the full amount)
                  </label>
                  <select
                    name="payer"
                    value={newExpense?.payer || user?.id || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none"
                  >
                    {user ? (
                      <option value={user.id}>{user.name}</option>
                    ) : (
                      <option value="">Select payer</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Participants (add who shared the cost)
                  </label>
                  <div className="space-y-2">
                    {user && (
                      <button
                        type="button"
                        onClick={() => {
                          const participant: SplitParticipant = {
                            id: user.id,
                            name: user.name,
                            upiId: user.upiId,
                            amount: 0,
                            paidBy: user.id,
                            settled: false,
                          }
                          setNewExpense(prev => {
                            const newExp: GroupExpense | null = {
                              ...(prev || {} as GroupExpense),
                              participants: [...(prev?.participants || []), participant],
                            }
                            return newExp
                          })
                        }}
                        className="w-full py-2 rounded-lg bg-primary-50 border border-primary-200 text-sm font-medium hover:bg-primary-100 transition-colors"
                      >
                        Add Myself ({user.name})
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!newExpense?.title || newExpense.totalAmount <= 0 || newExpense.participants.length < 2}
                  className={`w-full py-3 rounded-lg font-medium transition-colors bg-primary-600 text-white hover:bg-primary-700 ${
                    !newExpense?.title || newExpense.totalAmount <= 0 || newExpense.participants.length < 2
                      ? "opacity-60 cursor-not-allowed"
                      : ""
                  }`}
                >
                  Create Expense
                </button>

                {showCreate && (
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="mt-2 w-full py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </form>
            </div>
          )}

          {/* Create New Expense Button */}
          {!showCreate && (
            <button
              onClick={() => setShowCreate(true)}
              className="mb-6 w-full py-3 rounded-lg font-medium transition-colors bg-primary-600 text-white hover:bg-primary-700"
            >
              Create New Group Expense
            </button>
          )}

          {/* Expenses List */}
          {expenses.length === 0 && (
            <p className="text-gray-500 text-sm mb-6">
              No group expenses yet. Create one above to get started.
            </p>
          )}

          {expenses.map((expense) => (
            <div
              key={expense.id}
              className="bg-white rounded-lg p-6 mb-6 shadow-sm border border-border/50"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {expense.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {expense.description}
                  </p>
                </div>
                <p className="text-xl font-bold text-primary-600">
                  ₹{expense.totalAmount}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 mb-1">Payer</p>
                  <p className="font-medium">{expense.payer ? `₹${expense.totalAmount / expense.participants.length} shared by ${expense.payer}` : "Unknown"}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Category</p>
                  <p className="font-medium">{expense.category}</p>
                </div>
              </div>

              {/* Participants Section */}
              <div className="mt-4">
                <p className="text-gray-500 font-medium mb-3">
                  Participants ({expense.participants.length})
                </p>
                <div className="space-y-2">
                  {expense.participants.map((participant, idx) => (
                    <div
                      key={participant.id}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        participant.settled ? "bg-green-50" : "bg-red-50"
                      }`}
                    >
                      <div className="w-10 h-10 rounded bg-gray-200 flex items-center justify-center font-medium text-gray-600">
                        {participant.name.split(" ")[0][0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{participant.name}</p>
                        <p className="text-xs text-gray-500">₹{participant.amount}</p>
                      </div>
                      {participant.settled && (
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      ) || (
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Settle-Up Suggestions */}
              <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-blue-600 font-medium text-sm mb-2">
                  Settle-Up Suggestions
                </p>
                {getSettleUpSuggestions(expense).map((suggestion, idx) => {
                  if (suggestion.status === "success") {
                    return (
                      <p key={idx} className="text-green-600">
                        {suggestion.label}
                      </p>
                    )
                  }
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-1 px-1 py-0.5 rounded bg-gray-100 text-gray-700 text-xs"
                    >
                      <span className="font-medium">{suggestion.from}</span>
                      <span className="text-primary-600 text-xs">owes</span>
                      <span className="font-medium text-gray-600 text-xs">{suggestion.to}</span>
                      <span className="font-medium text-primary-600 text-xs">₹{suggestion.amount}</span>
                    </div>
                  )
                })}
              </div>

              {/* Settle Button */}
              {expense.participants.some(p => !p.settled) && (
                <button
                  onClick={() => window.alert("Settle expense feature coming soon")}
                  className="mt-3 w-full py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 text-sm"
                >
                  Mark All as Settled
                </button>
              )}
            </div>
          ))}

        </div>
      </main>
    </div>
  )
}