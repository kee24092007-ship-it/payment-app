import { createContext, useContext, useState, useEffect, ReactContext } from 'react'
import { v4 as uuidv4 } from 'uuid'

export type TransactionType = 'send' | 'receive' | 'request' | 'bill' | 'recharge' | 'refund'
export type TransactionCategory = 'food' | 'transfer' | 'bill' | 'recharge' | ' shopping' | 'income' | 'other'

export interface UserSummary {
  id: string
  name: string
  upiId: string
}

export interface Transaction {
  id: string
  type: TransactionType
  category: TransactionCategory
  amount: number
  status: 'completed' | 'pending' | 'failed' | 'cancelled'
  description: string
  timestamp: Date
  fromUser?: UserSummary
  toUser?: UserSummary
  note?: string
  UPIRef?: string
  idempotencyKey?: string
}

export interface AuditLogEntry {
  id: string
  action: 'login' | 'logout' | 'payment' | 'request' | 'refund' | 'setting_changed'
  message: string
  timestamp: Date
  userId?: string
}

export interface WalletState {
  balance: number
  pendingTransactions: Transaction[]
  transactionHistory: Transaction[]
  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>) => Transaction
  updateTransactionStatus: (txId: string, status: Transaction['status']) => void
  removeTransaction: (txId: string) => void
  searchTransactions: (query: string) => Transaction[]
  filterByCategory: (category: TransactionCategory) => Transaction[]
  getRecentTransactions: (limit?: number) => Transaction[]
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => AuditLogEntry
  getAuditLogs: () => AuditLogEntry[]
}

const initialBalance = 5000 // Starting mock balance

export const WalletContext = createContext<WalletState | null>(null)

export const useWallet = (): WalletState => {
  const context = useContext(WalletContext)
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

export const WalletProvider: React.FC<{
  children: React.ReactNode
  initialBalance?: number
}> = ({ children, initialBalance = initialBalance }) => {
  const [balance, setBalance] = useState<number>(initialBalance)
  const [transactionHistory, setTransactionHistory] = useState<Transaction[]>([])
  const [pendingTransactions, setPendingTransactions] = useState<Transaction[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([])

  // Add a transaction to history
  const addTransaction = (tx: Omit<Transaction, 'id' | 'timestamp'>) => {
    // Idempotency check: don't add if same idempotency key already exists
    const existing = transactionHistory.find(
      t => t.idempotencyKey && t.idempotencyKey === tx.idempotencyKey
    )
    if (existing) {
      console.log('Duplicate transaction blocked (idempotency key already used)')
      return existing
    }

    const newTx: Transaction = {
      ...tx,
      id: uuidv4(),
      timestamp: new Date(),
      idempotencyKey: tx.idempotencyKey,
    }

    setTransactionHistory(prev => [newTx, ...prev])

    // Update balance based on transaction type
    setBalance(prev => {
      if (tx.type === 'send' || tx.type === 'bill' || tx.type === 'recharge') {
        return prev - tx.amount
      } else if (tx.type === 'receive' || tx.type === 'refund') {
        return prev + tx.amount
      }
      return prev
    })

    setPendingTransactions(prev => [newTx, ...prev.filter(p => p.id !== newTx.id)])

    // Add audit log
    const logEntry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      action: 'payment',
      message: `Payment of ₹${tx.amount} ${tx.type}`,
      timestamp: new Date(),
      userId: user?.id,
    }
    setAuditLogs(prev => [logEntry, ...prev])

    return newTx
  }

  // Update transaction status
  const updateTransactionStatus = (txId: string, status: Transaction['status']) => {
    setTransactionHistory(prev =>
      prev.map(tx =>
        tx.id === txId ? { ...tx, status } : tx
      )
    )
    setPendingTransactions(prev =>
      prev.map(tx =>
        tx.id === txId ? { ...tx, status } : tx
      )
    )
  }

  // Remove transaction
  const removeTransaction = (txId: string) => {
    setTransactionHistory(prev => prev.filter(tx => tx.id !== txId))
    setPendingTransactions(prev => prev.filter(tx => tx.id !== txId))
  }

  // Search transactions
  const searchTransactions = (query: string) => {
    const lowerQuery = query.toLowerCase()
    return transactionHistory.filter(tx =>
      tx.description.toLowerCase().includes(lowerQuery) ||
      tx.UPIRef?.toLowerCase().includes(lowerQuery) ||
      tx.toUser?.upiId.toLowerCase().includes(lowerQuery) ||
      tx.fromUser?.upiId.toLowerCase().includes(lowerQuery)
    )
  }

  // Filter by category
  const filterByCategory = (category: TransactionCategory) => {
    return transactionHistory.filter(tx => tx.category === category)
  }

  // Get recent transactions
  const getRecentTransactions = (limit = 10) => {
    return transactionHistory
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit)
  }

  // Add audit log entry
  const addAuditLog = (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
    const newEntry: AuditLogEntry = {
      ...entry,
      id: `log-${Date.now()}`,
      timestamp: new Date(),
    }
    setAuditLogs(prev => [newEntry, ...prev])
    return newEntry
  }

  // Get audit logs
  const getAuditLogs = () => {
    return auditLogs
  }

  return (
    <WalletContext.Provider value={{
      balance,
      transactionHistory,
      pendingTransactions,
      addTransaction,
      updateTransactionStatus,
      removeTransaction,
      searchTransactions,
      filterByCategory,
      getRecentTransactions,
      addAuditLog,
      getAuditLogs,
    }}>
      {children}
    </WalletContext.Provider>
  )
}