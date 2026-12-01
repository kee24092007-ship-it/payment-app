import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useWallet } from '../context/WalletContext'
import { useTransactionContext } from '../context/TransactionContext'
import { Tv, Loader2, Layout, MessagesSquare, CreditCard, Shield, Music, GraduationCap, TrendingUp, AlertCircle, Clock, Users, Search, QrCode, Phone, LogOut } from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

export const Navigation: React.FC = () => {
  const { user } = useAuth()
  const { balance } = useWallet()

  const navItems: NavItem[] = [
    { label: 'Home', href: '/', icon: Layout },
    { label: 'Pay', href: '/pay', icon: Phone },
    { label: 'QR', href: '/qr', icon: QrCode },
    { label: 'Request', href: '/request', icon: Loader2 },
    { label: 'Bills', href: '/bills', icon: Zap },
    { label: 'Recharge', href: '/recharge', icon: Phone },
    { label: 'Groups', href: '/groups', icon: Users },
    { label: 'Insights', href: '/insights', icon: TrendingUp },
    { label: 'Fraud', href: '/fraud', icon: Shield, badge: 'new' },
    { label: 'Profile', href: '/profile', icon: CreditCard, badge: 'new' },
  ]

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-border/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary-500 text-white flex items-center justify-center font-bold text-sm">
              P
            </div>
            <span className="font-semibold text-lg font-medium">PayApp</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item, index) => (
            <Link
              key={index}
              to={item.href}
              className={`relative text-sm font-medium transition-colors ${user?.href === item.href ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'}`}
            >
              <item.icon className="w-4 h-4" />
              <span className="ml-1">{item.label}</span>
              {item.badge && (
                <span
                  className="absolute -top-1 -right-1 bg-red-500 text-xs text-white rounded-full w-3 h-3 flex items-center justify-center"
                >
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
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
                    user.name.split(' ')[1]?.[0]
                    .toUpperCase()}
                </div>
              </button>
              <div
                className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 px-3 border border-gray-200 z-10 wmin"
                style={{ display: 'none' }}
              >
                <span className="text-xs text-gray-500">Profile</span>
                <Link
                  to="/profile"
                  className="block text-sm text-gray-700 hover:text-gray-900 py-1 px-2"
                >
                  View Profile
                </Link>
                <button
                  onClick={() => {
                    const auth = useAuth()
                    auth.logout()
                  }}
                  className="block text-sm text-gray-700 hover:text-gray-900 py-1 px-2"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => window.location.href = '#signin'}
              className="text-sm font-medium text-primary-600 hover underline"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}