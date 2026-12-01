import { useWallet } from '../context/WalletContext'
import { useAuth } from '../context/AuthContext'
import { Loader2, Phone, Mail, Calendar, AlertCircle, CheckCircle, Clock, CurrencyDollar, Users, Search, MapPin } from 'lucide-react'
import { upiApi } from '../api/mockApi'
import { RequestMoneyRequest } from '../api/mockApi'

interface RequestFormValues {
  recipientUPI: string
  amount: string
  description: string
}

export const RequestMoney: React.FC = () => {
  const { balance } = useWallet()
  const { user } = useAuth()
  const { addTransaction } = useWallet()

  const [form, setForm] = React.useState<RequestFormValues>({
    recipientUPI: '',
    amount: '',
    description: '',
  })
  const [loading, setLoading] = React.useState(false)
  const [showConfirmation, setShowConfirmation] = React.useState(false)
  const [success, setSuccess] = React.useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const requestMoney = async () => {
    if (!form.recipientUPI || !form.amount || !form.description) {
      return
    }

    const amountNum = Number(form.amount)
    if (amountNum <= 0) return

    setLoading(true)

    try {
      // Create request transaction
      const tx = await addTransaction({
        type: 'request',
        category: 'transfer',
        amount: amountNum,
        status: 'pending',
        description: form.description,
        timestamp: new Date(),
      })

      setSuccess(true)
      setShowConfirmation(false)

      // Auto-clear form after a delay
      setTimeout(() => {
        setForm({
          recipientUPI: '',
          amount: '',
          description: '',
        })
        setLoading(false)
      }, 2000)
    } catch (error) {
      console.error('Request failed:', error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">

          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Request Money
          </h1>

          <form
            onSubmit={e => {
              e.preventDefault()
              requestMoney()
            }}
            className="space-y-5 max-w-2xl"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipient UPI ID
              </label>
              <div className="relative">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  onChange={handleChange}
                  name="recipientUPI"
                  type="text"
                  placeholder="Enter UPI ID (e.g., ravi@upi)"
                  value={form.recipientUPI}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (₹)
              </label>
              <div className="relative">
                <Loader2 className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  onChange={handleChange}
                  name="amount"
                  type="number"
                  min="1"
                  placeholder="Enter amount"
                  value={form.amount}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <div className="relative">
                <Mail className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <textarea
                  onChange={handleChange}
                  name="description"
                  rows={3}
                  placeholder="e.g., Dinner bill split, rent contribution..."
                  value={form.description}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors resize-none"
                ></textarea>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-lg font-medium transition-colors bg-primary-600 text-white hover:bg-primary-700`}
            >
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 hidden" />
                Request
              </span>
            </button>
          </form>

          {/* Confirmation */}
          {success && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
              <div
                className="bg-white rounded-lg p-6 max-w-sm w-full shadow-2xl transform scale-95 animate-in fade-in-0"
                style={{ maxWidth: '480px' }}
              >
                <p className="text-green-600 text-lg mb-4">
                  <CheckCircle className="w-8 h-8" />
                  Request sent!
                </p>
                <p className="text-gray-600 mb-6">
                  ₹{form.amount} requested from {form.recipientUPI}
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  They'll be notified and can accept or decline the request.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowConfirmation(false)}
                    className="flex-1 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}