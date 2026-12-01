
import React from 'react'
import { useWallet } from '../context/WalletContext'
import { useAuth } from '../context/AuthContext'
import { useTransactionContext } from '../context/TransactionContext'
import {
  Search,
  Loader2,
  Layout,
  Music,
  DollarSign,
  Phone,
  Zap,
  CircleHelp,
} from 'lucide-react'

interface TransactionFilter {
  category: TransactionCategory | 'all'
  status: Transaction['status'] | 'all'
  dateRange: 'all' | 'today' | 'this-week' | 'this-month' | 'custom'
}

export const TransactionHistory: React.FC = () => {
  const { transactionHistory, balance, searchTransactions } = useWallet()
  const { user } = useAuth()
  const { groupExpenses } = useTransactionContext()

  const [filter, setFilter] = React.useState<TransactionFilter>({
    category: 'all',
    status: 'all',
    dateRange: 'all',
  })

  const [searchQuery, setSearchQuery] = React.useState('')
  const [showFilters, setShowFilters] = React.useState(false)

  const now = new Date()

  const filteredTransactions = React.useMemo(() => {
    let result = [...transactionHistory]

    if (filter.status !== 'all') {
      result = result.filter(tx => tx.status === filter.status)
    }

    if (filter.category !== 'all') {
      result = result.filter(tx => tx.category === filter.category)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()

      result = result.filter(tx =>
        [
          tx.description,
          tx.UPIRef,
          tx.category,
        ].some(value =>
          String(value ?? '').toLowerCase().includes(query)
        )
      )
    }

    result = result.filter(tx => {
      const txTime = tx.timestamp.getTime()

      switch (filter.dateRange) {
        case 'today': {
          const todayStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
          ).getTime()

          return txTime >= todayStart
        }

        case 'this-week': {
          const weekStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() - now.getDay()
          ).getTime()

          return txTime >= weekStart
        }

        case 'this-month': {
          const monthStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
          ).getTime()

          return txTime >= monthStart
        }

        case 'custom':
        case 'all':
        default:
          return true
      }
    })

    return result.sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    )
  }, [
    filter,
    searchQuery,
    transactionHistory,
  ])

  const categories: {
    value: TransactionCategory | 'all'
    label: string
    icon: React.ElementType
  }[] = [
    { value: 'all', label: 'All', icon: Layout },
    { value: 'transfer', label: 'Transfer', icon: Phone },
    { value: 'bill', label: 'Bill', icon: Zap },
    { value: 'recharge', label: 'Recharge', icon: Music },
    { value: 'income', label: 'Income', icon: DollarSign },
    { value: 'other', label: 'Other', icon: CircleHelp },
  ]

  const dateRanges: {
    value: TransactionFilter['dateRange']
    label: string
  }[] = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'this-week', label: 'This Week' },
    { value: 'this-month', label: 'This Month' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">

          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Transaction History
          </h1>

          {/* Filter bar */}
          <div className="border rounded-lg p-4 mb-6 bg-white">

            <div className="flex flex-col sm:flex-row gap-3 mb-4">

              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Search transactions
                </label>

                <div className="relative">
                  <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                  <input
                    onChange={e => setSearchQuery(e.target.value)}
                    type="text"
                    placeholder="Search by UPI ID, name, description..."
                    value={searchQuery}
                    className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filter
                </label>

                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.value}
                      onClick={() =>
                        setFilter(f => ({
                          ...f,
                          category: cat.value,
                        }))
                      }
                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                        filter.category === cat.value
                          ? 'bg-primary-100 text-primary-600'
                          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                      }`}
                    >
                      <cat.icon className="w-3 h-3 mr-1 inline" />
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date range
                </label>

                <div className="flex flex-wrap items-center rounded-lg bg-gray-100 p-2">
                  {dateRanges.map(range => (
                    <button
                      key={range.value}
                      onClick={() =>
                        setFilter(f => ({
                          ...f,
                          dateRange: range.value,
                        }))
                      }
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        filter.dateRange === range.value
                          ? 'bg-primary-100 text-primary-600'
                          : 'text-gray-600'
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex-1 py-1 rounded-lg bg-primary-100 text-primary-600 text-sm font-medium hover:bg-primary-50 transition-colors"
              >
                {showFilters ? 'Collapse filters' : 'Show filters'}
              </button>
            </div>

            {showFilters && (
              <div className="mt-4 border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transaction status
                </label>

                <div className="flex flex-wrap gap-2">
                  {['all', 'success', 'pending', 'failed'].map(status => (
                    <button
                      key={status}
                      onClick={() =>
                        setFilter(f => ({
                          ...f,
                          status: status as TransactionFilter['status'],
                        }))
                      }
                      className={`px-3 py-2 rounded-lg text-sm capitalize ${
                        filter.status === status
                          ? 'bg-primary-100 text-primary-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {status === 'all' ? 'All Status' : status}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Transaction list */}
          <div className="space-y-4">

            {filteredTransactions.length === 0 && (
              <div className="py-8 text-center text-gray-500 bg-white rounded-lg">
                <Search className="w-6 h-6 mx-auto mb-3" />
                <p>No transactions found</p>
              </div>
            )}

            {filteredTransactions.map(tx => (
              <div
                key={tx.id}
                className="p-4 rounded-lg bg-white shadow-sm border border-border/50 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">

                  <div className="flex-1 min-w-0">

                    <div className="flex items-center gap-3 mb-1">

                      <div
                        className={`w-8 h-8 rounded ${
                          tx.category === 'transfer'
                            ? 'bg-primary-100'
                            : tx.category === 'bill'
                            ? 'bg-red-100'
                            : tx.category === 'recharge'
                            ? 'bg-green-100'
                            : tx.category === 'income'
                            ? 'bg-yellow-100'
                            : 'bg-gray-100'
                        } flex items-center justify-center shrink-0`}
                      >
                        {tx.category === 'transfer' && (
                          <Phone className="w-4 h-4 text-primary-600" />
                        )}

                        {tx.category === 'bill' && (
                          <Zap className="w-4 h-4 text-red-600" />
                        )}

                        {tx.category === 'recharge' && (
                          <Music className="w-4 h-4 text-green-600" />
                        )}

                        {tx.category === 'income' && (
                          <DollarSign className="w-4 h-4 text-yellow-600" />
                        )}

                        {tx.category === 'other' && (
                          <CircleHelp className="w-4 h-4 text-gray-500" />
                        )}
                      </div>

                      <div>
                        <p className="font-medium text-gray-900 truncate">
                          {tx.description}
                        </p>

                        <p className="text-xs text-gray-400">
                          {tx.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-gray-500">
                      {tx.UPIRef || 'No ref'} • {tx.category}
                    </p>
                  </div>

                  <div className="self-center font-medium text-primary-600">
                    {tx.type === 'send' ||
                    tx.type === 'bill' ||
                    tx.type === 'recharge'
                      ? `-₹${tx.amount}`
                      : tx.type === 'receive' ||
                        tx.type === 'refund'
                      ? `₹${tx.amount}`
                      : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary stats */}
          {filteredTransactions.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 bg-white rounded-lg p-4 shadow-sm">

              <div>
                <p className="text-xs text-gray-500">Total Sent</p>

                <p className="text-xl font-bold text-primary-600">
                  -₹
                  {filteredTransactions
                    .filter(tx =>
                      tx.type === 'send' ||
                      tx.type === 'bill' ||
                      tx.type === 'recharge'
                    )
                    .reduce((sum, tx) => sum + tx.amount, 0)
                    .toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Total Received</p>

                <p className="text-xl font-bold text-success-600">
                  ₹
                  {filteredTransactions
                    .filter(tx =>
                      tx.type === 'receive' || tx.type === 'refund'
                    )
                    .reduce((sum, tx) => sum + tx.amount, 0)
                    .toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Net Balance</p>

                <p
                  className={`text-xl font-semibold ${
                    balance >= 0
                      ? 'text-success-600'
                      : 'text-error-600'
                  }`}
                >
                  ₹{balance.toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">This Month</p>

                <p className="text-sm text-gray-500">
                  {filteredTransactions.filter(tx => {
                    const monthStart = new Date(
                      now.getFullYear(),
                      now.getMonth(),
                      1
                    ).getTime()

                    return tx.timestamp.getTime() >= monthStart
                  }).length} transactions
                </p>
              </div>

            </div>
          )}

        </div>
      </main>
    </div>
  )
}
