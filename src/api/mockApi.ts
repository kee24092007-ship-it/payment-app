import {
  User,
  Transaction,
  TransactionType,
  TransactionCategory,
  GroupExpense,
  SplitParticipant,
} from '../context'

// Mock user database
const users: User[] = [
  {
    id: 'user-1',
    name: 'Arjun Patel',
    email: 'arjun@email.com',
    phone: '+91 98765 43210',
    upiId: 'arjun@upi',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'user-2',
    name: 'Priya Sharma',
    email: 'priya@email.com',
    phone: '+91 98765 43211',
    upiId: 'priya@upi',
    createdAt: new Date('2024-02-20'),
  },
  {
    id: 'user-3',
    name: 'Ravi Kumar',
    email: 'ravi@email.com',
    phone: '+91 98765 43212',
    upiId: 'ravi@upi',
    createdAt: new Date('2024-03-10'),
  },
  {
    id: 'user-4',
    name: 'Neha Singh',
    email: 'neha@email.com',
    phone: '+91 98765 43213',
    upiId: 'neha@upi',
    createdAt: new Date('2024-04-05'),
  },
]

// Mock transaction history
const mockTransactions: Transaction[] = [
  {
    id: 'tx-1',
    type: 'send',
    category: 'transfer',
    amount: 1500,
    status: 'completed',
    description: 'Paid Ravi Kumar',
    timestamp: new Date('2026-11-28T14:30:00'),
    toUser: { id: 'user-3', name: 'Ravi Kumar', upiId: 'ravi@upi' },
    UPIRef: 'UPI1234567890',
  },
  {
    id: 'tx-2',
    type: 'receive',
    category: 'transfer',
    amount: 2000,
    status: 'completed',
    description: 'Received from Priya Sharma',
    timestamp: new Date('2026-11-28T10:15:00'),
    fromUser: { id: 'user-2', name: 'Priya Sharma', upiId: 'priya@upi' },
    UPIRef: 'UPI0987654321',
  },
  {
    id: 'tx-3',
    type: 'bill',
    category: 'bill',
    amount: 899,
    status: 'completed',
    description: 'Electricity bill',
    timestamp: new Date('2026-11-27T18:45:00'),
    UPIRef: 'UPI1122334455',
  },
  {
    id: 'tx-4',
    type: 'recharge',
    category: 'recharge',
    amount: 250,
    status: 'completed',
    description: 'Mobile recharge',
    timestamp: new Date('2026-11-27T16:20:00'),
    UPIRef: 'UPI6677889900',
  },
  {
    id: 'tx-5',
    type: 'send',
    category: 'transfer',
    amount: 500,
    status: 'completed',
    description: 'Split dinner bill',
    timestamp: new Date('2026-11-27T20:00:00'),
    toUser: { id: 'user-4', name: 'Neha Singh', upiId: 'neha@upi' },
    UPIRef: 'UPI3344556677',
  },
]

// Mock group expenses
const mockGroupExpenses: GroupExpense[] = [
  {
    id: 'exp-1',
    title: 'Weekend Trip',
    description: 'Group lunch and activities',
    totalAmount: 3200,
    payer: 'user-1',
    participants: [
      { id: 'user-1', name: 'Arjun Patel', upiId: 'arjun@upi', amount: 800, paidBy: 'user-1', settled: true },
      { id: 'user-2', name: 'Priya Sharma', upiId: 'priya@upi', amount: 800, paidBy: 'user-2', settled: true },
      { id: 'user-3', name: 'Ravi Kumar', upiId: 'ravi@upi', amount: 800, paidBy: 'user-3', settled: false },
      { id: 'user-4', name: 'Neha Singh', upiId: 'neha@upi', amount: 800, paidBy: 'user-4', settled: false },
    ],
    category: 'food',
    createdAt: new Date('2026-11-25'),
  },
  {
    id: 'exp-2',
    title: 'Office Lunch',
    description: 'Team lunch',
    totalAmount: 1500,
    payer: 'user-2',
    participants: [
      { id: 'user-1', name: 'Arjun Patel', upiId: 'arjun@upi', amount: 375, paidBy: 'user-1', settled: true },
      { id: 'user-2', name: 'Priya Sharma', upiId: 'priya@upi', amount: 375, paidBy: 'user-2', settled: true },
      { id: 'user-3', name: 'Ravi Kumar', upiId: 'ravi@upi', amount: 375, paidBy: 'user-3', settled: false },
      { id: 'user-4', name: 'Neha Singh', upiId: 'neha@upi', amount: 375, paidBy: 'user-4', settled: false },
    ],
    category: 'food',
    createdAt: new Date('2026-11-20'),
  },
]

// Mock bill categories
const billCategories = [
  { id: 'elec', name: 'Electricity', icon: 'Zap', color: 'bg-blue-500' },
  { id: 'water', name: 'Water', icon: 'Tropican', color: 'bg-teal-500' },
  { id: 'gas', name: 'Gas', icon: 'Flame', color: 'bg-orange-500' },
  { id: 'netflix', name: 'Netflix', icon: 'Screen', color: 'bg-purple-500' },
  { id: 'spotify', name: 'Spotify', icon: 'Music', color: 'bg-green-500' },
  { id: 'mobile', name: 'Mobile', icon: 'Phone', color: 'bg-indigo-500' },
]

// Mock recharge categories
const rechargeCategories = [
  { id: 'prepaid', name: 'Prepaid', icon: 'Signal', color: 'bg-green-500' },
  { id: 'postpaid', name: 'Postpaid', icon: 'Phone', color: 'bg-indigo-500' },
  { id: 'dth', name: 'DTH', icon: 'Tv', color: 'bg-purple-500' },
]

// Auth storage key
const AUTH_KEY = 'payment-app-auth'
const WALLET_KEY = 'payment-app-wallet'
const TRANSACTION_KEY = 'payment-app-transactions'
const GROUP_KEY = 'payment-app-groups'

// LocalStorage helpers
const getFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : defaultValue
  } catch {
    return defaultValue
  }
}

const saveToStorage = <T>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage errors
  }
}

// Initialize from storage on first load
saveToStorage(AUTH_KEY, users[0])
saveToStorage(WALLET_KEY, {
  balance: 5000,
  transactionHistory: mockTransactions,
  pendingTransactions: [],
})
saveToStorage(TRANSACTION_KEY, mockTransactions)
saveToStorage(GROUP_KEY, mockGroupExpenses)

// API type definitions
export interface LoginRequest {
  email: string
  otp: string
}

export interface SignupRequest {
  name: string
  email: string
  phone: string
  otp: string
}

export interface SendMoneyRequest {
  upiId: string
  amount: number
  note?: string
}

export interface RequestMoneyRequest {
  upiId: string
  amount: number
  description: string
}

export interface BillPaymentRequest {
  category: keyof typeof billCategories
  amount: number
  description: string
}

export interface RechargeRequest {
  category: keyof typeof rechargeCategories
  amount: number
  description: string
}

export interface UPISearchResult {
  upiId: string
  name: string
  phone: string
  status: 'active' | 'inactive'
}

// Mock delay function
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Fix duplicate property names in object literals
const safeObjectAssign = <T, U>(obj: T & U): T & U => obj as T & U

// Auth API
export const authApi = {
  login: async (request: LoginRequest) => {
    await delay(1000)

    const user = users.find(u => u.email === request.email)
    if (!user) {
      throw new Error('User not found. Please sign up first.')
    }

    // Mock OTP verification - accept any 6-digit OTP
    if (!/^\d{6}$/.test(request.otp)) {
      throw new Error('Invalid OTP. Please check and try again.')
    }

    // Save user to storage
    saveToStorage(AUTH_KEY, user)

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        upiId: user.upiId,
      },
    }
  },

  signup: async (request: SignupRequest) => {
    await delay(1000)

    // Check if user already exists
    if (users.some(u => u.email === request.email)) {
      throw new Error('An account already exists with this email.')
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: request.name,
      email: request.email,
      phone: request.phone,
      upiId: `${request.email.split('@')[0]}@upi`,
      createdAt: new Date(),
    }

    users.push(newUser)
    saveToStorage(AUTH_KEY, newUser)

    return {
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        upiId: newUser.upiId,
      },
    }
  },

  verifyOTP: async (email: string, otp: string) => {
    await delay(500)
    if (!/^\d{6}$/.test(otp)) {
      throw new Error('Invalid OTP format')
    }
    return { success: true }
  },
}

// Wallet API
export const walletApi = {
  getBalance: async () => {
    await delay(500)
    const stored = localStorage.getItem(WALLET_KEY)
    const wallet = stored ? JSON.parse(stored) : { balance: 5000, transactionHistory: [], pendingTransactions: [] }
    return wallet.balance
  },

  getTransactionHistory: async () => {
    await delay(500)
    const stored = localStorage.getItem(TRANSACTION_KEY)
    return stored ? JSON.parse(stored) : mockTransactions
  },

  getPendingTransactions: async () => {
    await delay(500)
    const stored = localStorage.getItem(WALLET_KEY)
    const wallet = stored ? JSON.parse(stored) : { balance: 5000, transactionHistory: [], pendingTransactions: [] }
    return wallet.pendingTransactions
  },

  addTransaction: async (transaction: Omit<Transaction, 'id' | 'timestamp'>) => {
    await delay(800)

    const storedTx = localStorage.getItem(TRANSACTION_KEY)
    const txHistory = storedTx ? JSON.parse(storedTx) : mockTransactions

    const newTx: Transaction = {
      ...transaction,
      id: `tx-${Date.now()}`,
      timestamp: new Date(),
    } as Transaction

    txHistory.unshift(newTx)
    localStorage.setItem(TRANSACTION_KEY, JSON.stringify(txHistory))

    // Update balance
    const storedWallet = localStorage.getItem(WALLET_KEY)
    let wallet: { balance: number; transactionHistory: Transaction[]; pendingTransactions: Transaction[] } = storedWallet ? JSON.parse(storedWallet) : { balance: 5000, transactionHistory: [], pendingTransactions: [] }

    if (transaction.type === 'send' || transaction.type === 'bill' || transaction.type === 'recharge') {
      wallet.balance = Math.max(0, wallet.balance - transaction.amount)
    } else if (transaction.type === 'receive' || transaction.type === 'refund') {
      wallet.balance += transaction.amount
    }

    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet))

    return {
      success: true,
      transaction: newTx,
      newBalance: wallet.balance,
    }
  },

  updateTransactionStatus: async (txId: string, status: Transaction['status']) => {
    await delay(500)

    const storedTx = localStorage.getItem(TRANSACTION_KEY)
    let txHistory = storedTx ? JSON.parse(storedTx) : mockTransactions

    const txIndex = txHistory.findIndex((t: any) => t.id === txId)
    if (txIndex === -1) throw new Error('Transaction not found')

    txHistory[txIndex].status = status
    localStorage.setItem(TRANSACTION_KEY, JSON.stringify(txHistory))

    return { success: true }
  },
}

// UPI Search API
export const upiApi = {
  searchUPI: async (query: string): Promise<UPISearchResult[]> => {
    await delay(800)

    const lowerQuery = query.toLowerCase().trim()

    // Search in mock users
    const results = users
      .filter(user =>
        user.upiId.toLowerCase().includes(lowerQuery) ||
        user.name.toLowerCase().includes(lowerQuery) ||
        user.phone.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 10)

    return results.map(user => ({
      upiId: user.upiId,
      name: user.name,
      phone: user.phone,
      status: 'active',
    }))
  },

  getUPIById: async (upiId: string): Promise<UPISearchResult | null> => {
    await delay(500)
    const user = users.find(u => u.upiId === upiId)
    if (!user) return null
    return {
      upiId: user.upiId,
      name: user.name,
      phone: user.phone,
      status: 'active',
    }
  },
}

// Bill & Recharge API
export const billsApi = {
  getBillCategories: async () => {
    await delay(500)
    return billCategories.map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
    }))
  },

  getRechargeCategories: async () => {
    await delay(500)
    return rechargeCategories.map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
    }))
  },

  payBill: async (request: BillPaymentRequest) => {
    await delay(1200)

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'bill',
      category: request.category as TransactionCategory,
      amount: request.amount,
      status: 'completed',
      description: request.description,
      timestamp: new Date(),
      UPIRef: `BILL-${Date.now()}`,
    }

    const result = await walletApi.addTransaction(tx)

    // Add scam warning for suspicious amounts
    if (request.amount > 5000) {
      // Just log it, don't block the payment
      console.warn(`⚠️ Scam warning: Large bill payment of ₹${request.amount} detected`)
    }

    return result
  },

  recharge: async (request: RechargeRequest) => {
    await delay(1200)

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'recharge',
      category: request.category as TransactionCategory,
      amount: request.amount,
      status: 'completed',
      description: request.description,
      timestamp: new Date(),
      UPIRef: `RECHARGE-${Date.now()}`,
    }

    const result = await walletApi.addTransaction(tx)

    return result
  },
}

// Group Expenses API
export const groupApi = {
  getGroupExpenses: async () => {
    await delay(500)
    const stored = localStorage.getItem(GROUP_KEY)
    return stored ? JSON.parse(stored) : mockGroupExpenses
  },

  addGroupExpense: async (expense: Omit<GroupExpense, 'id' | 'createdAt'>) => {
    await delay(800)

    const stored = localStorage.getItem(GROUP_KEY)
    const expenses = stored ? JSON.parse(stored) : mockGroupExpenses

    const newExpense: GroupExpense = {
      ...expense,
      id: `exp-${Date.now()}`,
      createdAt: new Date(),
    }

    expenses.unshift(newExpense)
    localStorage.setItem(GROUP_KEY, JSON.stringify(expenses))

    return {
      success: true,
      expense: newExpense,
    }
  },

  settleExpense: async (expenseId: string, participantId: string) => {
    await delay(800)

    const stored = localStorage.getItem(GROUP_KEY)
    let expenses: GroupExpense[] = stored ? JSON.parse(stored) : mockGroupExpenses

    const expenseIndex = expenses.findIndex(exp => exp.id === expenseId)
    if (expenseIndex === -1) throw new Error('Expense not found')

    const expense = expenses.find(exp => exp.id === expenseId)
    if (!expense) throw new Error('Expense not found')

    const participantIndex = expense.participants.findIndex(
      (p: SplitParticipant) => p.id === participantId
    )
    if (participantIndex === -1) throw new Error('Participant not found')

    expense.participants[participantIndex].settled = true

    // Check if all settled
    const allSettled = expense.participants.every(
      (p: SplitParticipant) => p.settled
    )
    if (allSettled) {
      expenses[expenseIndex].settledAt = new Date()
    }

    localStorage.setItem(GROUP_KEY, JSON.stringify(expenses))

    return {
      success: true,
      expense: expenses[expenseIndex],
    }
  },
}