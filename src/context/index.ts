export * from './AuthContext'
export * from './WalletContext'
export * from './TransactionContext'
export * from './StripeContext'

import { User } from './AuthContext'

export interface AuthState {
  user: User | null
  isLoading: boolean
  login: (email: string, otp: string, pin?: string) => Promise<void>
  logout: () => void
  refreshUser: () => void
  verifyPin: (pin: string) => boolean
}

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
  category: string
  amount: number
  description: string
}

export interface RechargeRequest {
  category: string
  amount: number
  description: string
}

export interface UPISearchResult {
  upiId: string
  name: string
  phone: string
  status: 'active' | 'inactive'
}