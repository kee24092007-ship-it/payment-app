import { useWallet } from '../context/WalletContext'
import { useAuth } from '../context/AuthContext'
import { Loader2, Zap, Calendar, Mail, RefreshCw, AlertCircle, CheckCircle, Clock, Shield, Music, GraduationCap, Users, Search, MapPin, Phone, CreditCard } from 'lucide-react'
import CurrencyDollar from '@lucide-react/currency-dollar'
import { upiApi, billsApi } from '../api/mockApi'
import { BillPaymentRequest } from '../api/mockApi'

interface BillFormValues {
  category: keyof typeof billCategories
  amount: string
  description: string
}

export const BillPay: React.FC = () => {
  const { balance } = useWallet()
  const { user } = useAuth()
  const { addTransaction } = useWallet()

  const [form, setForm] = React.useState<BillFormValues>({
    category: 'elec',
    amount: '',
    description: '',
  })
  const [loading, setLoading] = React.useState(false)
  const [showConfirmation, setShowConfirmation] = React.useState(false)
  const [scamWarning, setScamWarning] = React.useState(false)
  const [billCategories, setBillCategories] = React.useState<any[]>([])

  // Load bill categories
  React.useEffect(() => {
    billsApi.getBillCategories().then(cats => setBillCategories(cats))
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]: value as any,
    }))
  }

  const payBill = async () => {
    if (!form.amount || Number(form.amount) <= 0) return

    const amountNum = Number(form.amount)
    if (amountNum > balance) {
      // Insufficient funds
      return
    }

    // Scam warning for large amounts
    if (amountNum > 5000) {
      setScamWarning(true)
      return
    }

    setLoading(true)
    setScamWarning(false)

    try {
      const result = await billsApi.payBill({
        category: form.category,
        amount: amountNum,
        description: form.description,
      })

      if (result.success) {
        addTransaction({
          type: 'bill',
          category: form.category,
          amount: amountNum,
          status: 'completed',
          description: form.description,
          UPIRef: result.UPIRef,
        })

        setShowConfirmation(true)
        setForm({
          category: 'elec',
          amount: '',
          description: '',
        })
      }
    } catch (error) {
      console.error('Bill payment failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">

          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Pay Bills
          </h1>

          {/* Balance display */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-gray-600">Wallet Balance</h2>
            <p className="text-2xl font-bold text-primary-600">₹{balance}</p>
          </div>

          {/* Bill categories */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            {billCategories.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setForm(f => ({ ...f, category: cat.id }))}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${form.category === cat.id ? 'bg-primary-100 text-primary-600' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'}`}
              >
                <div className="w-3 h-3 rounded mr-2" style={{ backgroundColor: cat.color.replace('bg-', '') }} />
                {cat.name}
              </button>
            ))}
          </div>

          {/* Payment form */}
          <form
            onSubmit={e => {
              e.preventDefault()
              payBill()
            }}
            className="space-y-4 max-w-md"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <div className="relative">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  onChange={handleChange}
                  name="category"
                  value={form.category}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors appearance-none"
                >
                  <option value="elec">Electricity</option>
                  <option value="water">Water</option>
                  <option value="gas">Gas</option>
                  <option value="netflix">Netflix</option>
                  <option value="spotify">Spotify</option>
                  <option value="mobile">Mobile</option>
                </select>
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
              {form.amount && Number(form.amount) > 5000 && (
                <p className="text-xs text-red-500 mt-1">
                  ⚠️ Large payment - scam warning enabled
                </p>
              )}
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
                  rows={2}
                  placeholder="e.g., Monthly electricity bill"
                  value={form.description}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors resize-none"
                ></textarea>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-medium transition-colors ${loading
                ? 'opacity-60 cursor-not-allowed bg-gray-200'
                : 'bg-primary-600 text-white hover:bg-primary-700'}`}
            >
              {loading ? 'Processing...' : 'Pay Bill'}
            </button>
          </form>

          {/* Scam Warning Modal */}
          {scamWarning && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6">
              <div
                className="bg-white rounded-xl p-8 max-w-md w-full shadow-2xl transform scale-100 animate-in fade-in-0"
                style={{ maxWidth: '480px' }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-red-100 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-red-600 mb-2">
                      ⚠️ Scam Warning
                    </h3>
                    <p className="text-gray-600 mb-4">
                      This is a large bill payment amount. Please verify the payee details
                      carefully. Large payments are more susceptible to fraud. Consider
                      splitting the payment or confirming with the payee directly.
                    </p>
                    <p className="text-sm text-gray-500">
                      UPI will not reverse payments automatically.
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setScamWarning(false)}
                    className="flex-1 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Continue anyway
                  </button>
                  <button
                    onClick={() => setScamWarning(false)}
                    className="flex-1 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                  >
                    Cancel payment
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Confirmation modal */}
          {showConfirmation && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
              <div
                className="bg-white rounded-lg p-6 max-w-sm w-full shadow-2xl transform scale-95 animate-in fade-in-0"
                style={{ maxWidth: '480px' }}
              >
                <p className="text-green-600 text-lg mb-4">
                  <CheckCircle className="w-8 h-8" />
                  Payment successful!
                </p>
                <p className="text-gray-600 mb-4">
                  ₹{form.amount} paid to {form.category}
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  UPI Ref: UPI-{Date.now()}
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