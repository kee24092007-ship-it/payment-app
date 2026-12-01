import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Loader2, Lock, Shield, CheckCircle, XCircle } from 'lucide-react'

export const SetupPinScreen: React.FC = () => {
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { logout } = useAuth()

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '')
    setPin(value)
  }

  const handleConfirmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '')
    setConfirmPin(value)
  }

  const setupPin = async () => {
    if (pin.length !== 4) return
    if (pin !== confirmPin) return

    setIsLoading(true)

    // Mock PIN setup - save to localStorage
    localStorage.setItem('payment-app-pin', pin)

    setIsLoading(false)

    // Auto-login after PIN setup
    setTimeout(() => {
      logout()
      window.location.href = '/'
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl transform scale-95 animate-in fade-in-0 w-full max-w-xs">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Set Up PIN
        </h2>

        <p className="text-gray-500 text-sm mb-8">
          Set a 4-digit PIN for secure login. You'll need this every time you open the app.
        </p>

        <form
          onSubmit={e => {
            e.preventDefault()
            setupPin()
          }}
          className="space-y-6"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PIN
            </label>
            <div className="relative">
              <Lock className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                onChange={handlePinChange}
                type="password"
                placeholder="1234"
                maxLength="4"
                value={pin}
                className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors text-center"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirm PIN
            </label>
            <div className="relative">
              <Lock className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                onChange={handleConfirmChange}
                type="password"
                placeholder="1234"
                maxLength="4"
                value={confirmPin}
                className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors text-center"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || pin.length !== 4 || pin !== confirmPin}
            className={`w-full py-3 rounded-lg font-medium transition-colors ${isLoading ? 'opacity-60 cursor-not-allowed bg-gray-200' : pin.length === 4 && pin === confirmPin ? 'bg-primary-600 text-white hover:bg-primary-700' : 'opacity-60 cursor-not-allowed bg-gray-200'}`}
          >
            {isLoading ? 'Setting up...' : pin.length === 4 && pin === confirmPin ? 'Setup PIN' : 'PINs do not match'}
          </button>
        </form>

        {pin.length === 4 && (
          <p className="mt-6 text-sm text-gray-500">
            PIN set successfully! You'll be redirected to the app shortly.
          </p>
        )}
      </div>
    </div>
  )
}