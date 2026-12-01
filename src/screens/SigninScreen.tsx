import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Loader2, Lock, Mail, Phone, Shield, CheckCircle, XCircle } from 'lucide-react'

export const SigninScreen: React.FC = () => {
  const [email, setEmail] = useState('')
  const [otp, setOTP] = useState('')
  const [otpStep, setOTPStep] = useState<'send' | 'verify'>('send')
  const [isLoading, setIsLoading] = useState(false)
  const { login, user } = useAuth()

  const sendOTP = async () => {
    if (!email) return
    setIsLoading(true)
    try {
      await login(email, '') // Just verify user exists
      setOTPStep('verify')
    } catch (error) {
      console.error('OTP send failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const verifyAndLogin = async () => {
    if (!otp || otp.length !== 6) return
    setIsLoading(true)
    try {
      await login(email, otp)
      // Navigate away after successful login
      setTimeout(() => {
        window.location.href = '/'
      }, 1500)
    } catch (error) {
      console.error('Login failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl transform scale-95 animate-in fade-in-0 w-full max-w-xs">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {otpStep === 'send' ? 'Sign In' : 'Verify OTP'}
          </h2>
          <button
            onClick={() => setOTPStep('send')}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Back
          </button>
        </div>

        {otpStep === 'send' && (
          <form
            onSubmit={e => {
              e.preventDefault()
              sendOTP()
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email or Phone
              </label>
              <div className="relative">
                <Mail className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  onChange={e => setEmail(e.target.value)}
                  type="email"
                  placeholder="Enter your email or phone"
                  value={email}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-medium transition-colors ${isLoading ? 'opacity-60 cursor-not-allowed bg-gray-200' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
            >
              {isLoading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        )}

        {otpStep === 'verify' && (
          <form
            onSubmit={e => {
              e.preventDefault()
              verifyAndLogin()
            }}
            className="space-y-4"
          >
            <p className="text-sm text-gray-500 mb-4">
              We've sent an OTP to {email}. Enter the 6-digit code below.
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                OTP Code
              </label>
              <div className="relative">
                <Loader2 className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  onChange={e => setOTP(e.target.value)}
                  type="text"
                  maxLength="6"
                  placeholder="123456"
                  value={otp}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors text-center"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-medium transition-colors ${isLoading ? 'opacity-60 cursor-not-allowed bg-gray-200' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}