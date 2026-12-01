import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from './context/AuthContext'
import { WalletProvider } from './context/WalletContext'
import { TransactionContextProvider } from './context/TransactionContext'
import { StripeProvider } from './context/StripeContext'
import { Navigation } from './components/Navigation'
import { PayMoney } from './components/PayMoney'
import { RequestMoney } from './components/RequestMoney'
import { QRScanner } from './components/QRScanner'
import { TransactionHistory } from './components/TransactionHistory'
import { BillPay } from './components/BillPay'
import { VoicePay } from './components/VoicePay'
import { GroupExpense } from './components/GroupExpense'
import { FraudDetection } from './components/FraudDetection'
import { SpendInsights } from './components/SpendInsights'
import { SigninScreen } from './screens/SigninScreen'
import { SetupPinScreen } from './screens/SetupPinScreen'

const App: React.FC = () => {
  const { user, isLoading } = useAuth()

  // Initialize wallet and transaction contexts after auth
  useEffect(() => {
    // Wait for auth to complete, then set up contexts
    const checkAuth = setTimeout(() => {
      // Auth state is managed by AuthProvider
    }, 100)
    return () => clearTimeout(checkAuth)
  }, [user, isLoading])

  // If loading, show nothing (or a splash)
  if (isLoading && !user) {
    return null
  }

  return (
    <WalletProvider>
      <TransactionContextProvider>
        <StripeProvider publishableKey="pk_test_YourStripeKey">
          <Router>
            <nav className="bg-white border-b border-border/50 shadow-sm">
              <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-primary-500 text-white flex items-center justify-center font-bold text-sm">
                    P
                  </div>
                  <span className="font-semibold text-lg font-medium">PayApp</span>
                </div>

                <div className="hidden md:flex items-center gap-8">
                  <NavLink
                    to="/"
                    className="relative text-sm font-medium transition-colors hover:text-primary-600"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2.286 6.857L21 7m0 0l-5.286 2.143L8.714 7M5 19a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v10a2 2 0 01-2 2h-6a2 2 0 01-2-2z" />
                    </svg>
                    <span>Home</span>
                  </NavLink>

                  <NavLink
                    to="/pay"
                    className="relative text-sm font-medium transition-colors hover:text-primary-600"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M2 12l20-8V7a2 2 0 00-2-2H2a2 2 0 00-2 2v5zM2 21l10-6H2v-2h10v2z" />
                    </svg>
                    <span>Pay</span>
                  </NavLink>

                  <NavLink
                    to="/request"
                    className="relative text-sm font-medium transition-colors hover:text-primary-600"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M13 2L3 14h9l-1 8 10-6h-9l1-8z" />
                    </svg>
                    <span>Request</span>
                  </NavLink>

                  <NavLink
                    to="/bills"
                    className="relative text-sm font-medium transition-colors hover:text-primary-600"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M13 2V7h8v5h-5v6h5v5h-8v5H8v-5H3v5h5v-6H5v-5H1v5H0l2.286 6.857L17 7l-4.714 2.143L5 19l6.714-2.143L13 7z" />
                    </svg>
                    <span>Bills</span>
                  </NavLink>

                  <NavLink
                    to="/recharge"
                    className="relative text-sm font-medium transition-colors hover:text-primary-600"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18 20v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M2 4h20v2H2V4zm9-3V5a2 2 0 002 2h2a2 2 0 002-2v-2h-2z" />
                    </svg>
                    <span>Recharge</span>
                  </NavLink>
                </div>

                <div className="flex items-center gap-3">
                  {user ? (
                    <div className="relative">
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-800"
                      >
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-medium text-xs">
                          {user.name.split(' ')[0][0]
                            .toUpperCase() +
                            (user.name.split(' ')[1] || '')?.[0]
                            .toUpperCase()}
                        </div>
                      </button>
                      <div
                        className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 px-3 border border-gray-200 z-10"
                        style={{ display: user ? 'block' : 'none' }}
                      >
                        <span className="text-xs text-gray-500">Profile</span>
                        <NavLink
                          to="/profile"
                          className="block text-sm text-gray-700 hover:text-gray-900 py-1 px-2"
                        >
                          View Profile
                        </NavLink>
                        <button
                          onClick={() => {}}
                          className="block text-sm text-gray-700 hover:text-gray-900 py-1 px-2"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  ) : (
                    <NavLink
                      to="/signin"
                      className="text-sm font-medium text-primary-600 hover underline"
                    >
                      Sign In
                    </NavLink>
                  )}
                </div>
              </div>
            </nav>

            <main className="p-4 md:p-6">
              <Routes>
                <Route path="/signin" element={<SigninScreen />} />
                <Route path="/setup-pin" element={<SetupPinScreen />} />
                <Route path="/" element={<PayMoney />} />
                <Route path="/request" element={<RequestMoney />} />
                <Route path="/qr" element={<QRScanner />} />
                <Route path="/transactions" element={<TransactionHistory />} />
                <Route path="/bills" element={<BillPay />} />
                <Route path="/groups" element={<GroupExpense />} />
                <Route path="/fraud" element={<FraudDetection />} />
                <Route path="/insights" element={<SpendInsights />} />
                <Route path="/profile" element={<ProfileScreen />} />
              </Routes>
            </main>
          </Router>
        </StripeProvider>
      </TransactionContextProvider>
    </WalletProvider>
  )
}

const ProfileScreen: React.FC = () => {
  const { user } = useAuth()
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>
      {user ? (
        <div className="max-w-xl bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center font-medium text-gray-400">
              {user.name.split(' ')[0][0]
                .toUpperCase() +
                user.name.split(' ')[1]?.[0]
                .toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-gray-900">{user.name}</p>
              <p className="text-sm text-gray-500">{user.email}</p>
              <p className="text-sm text-gray-500">{user.phone}</p>
              <p className="text-sm text-gray-500">UPI ID: {user.upiId}</p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-border/50">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Account Settings</h3>
            <NavLink
              to="/setup-pin"
              className="block text-sm text-gray-700 hover:text-gray-900 py-2 px-3 rounded-lg transition-colors"
            >
              Change PIN
            </NavLink>
            <NavLink
              to="/"
              className="block text-sm text-gray-700 hover:text-gray-900 py-2 px-3 rounded-lg transition-colors mt-3"
            >
              Back to Home
            </NavLink>
          </div>
        </div>
      ) : (
        <p className="text-gray-500">Please sign in first</p>
      )}
    </div>
  )
}

export default App