import React, { createContext, useContext, useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

// Simple bcrypt-like hashing for PINs (client-safe base64 encoding simulation)
export const hashPin = (pin: string): string => {
  try {
    const hashed = btoa(pin)
    return `$${hashed}`
  } catch {
    return `$${pin}`
  }
}

export const verifyPinHash = (enteredPin: string, storedHash: string): boolean => {
  if (!storedHash.startsWith('$')) return false
  try {
    const storedPin = atob(storedHash.slice(1))
    return enteredPin === storedPin
  } catch {
    return false
  }
}

// Rate tracking: max 3 attempts per 5 minutes per key
const rateLimits = new Map<string, { count: number; first: number }>()

export const checkRateLimit = (key: string, limit: number, windowMs: number): boolean => {
  const now = Date.now()
  const entry = rateLimits.get(key)

  if (!entry) {
    rateLimits.set(key, { count: 1, first: now })
    return true
  }

  if (now - entry.first > windowMs) {
    // Reset window
    rateLimits.set(key, { count: 1, first: now })
    return true
  }

  if (entry.count >= limit) {
    return false
  }

  entry.count += 1
  rateLimits.set(key, entry)
  return true
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  upiId: string
  createdAt: Date
  pinHash?: string
}

export interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, otp: string, pin?: string) => Promise<void>
  logout: () => void
  refreshUser: () => void
  verifyPin: (pin: string) => boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{
  children: React.ReactNode
  initialUser?: User
}> = ({ children, initialUser }) => {
  const [user, setUser] = useState<User | null>(initialUser ?? null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate user initialization from storage or default demo user
    const savedUser = localStorage.getItem('payment-app-auth')
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser)
        setUser(parsed)
        setIsLoading(false)
        return
      } catch {
        // fallback
      }
    }

    const defaultUser: User = {
      id: 'user-1',
      name: 'Arjun Patel',
      email: 'arjun@email.com',
      phone: '+91 98765 43210',
      upiId: 'arjun@upi',
      createdAt: new Date(),
      pinHash: hashPin('1234'),
    }
    setUser(defaultUser)
    localStorage.setItem('payment-app-auth', JSON.stringify(defaultUser))
    setIsLoading(false)
  }, [])

  const login = async (email: string, otp: string, pin?: string) => {
    setIsLoading(true)
    // Rate limit check
    if (!checkRateLimit(`login-${email}`, 3, 5 * 60 * 1000)) {
      setIsLoading(false)
      throw new Error('Too many login attempts. Please wait 5 minutes.')
    }

    await new Promise(resolve => setTimeout(resolve, 800))

    if (otp.length === 6 && /^\d+$/.test(otp)) {
      const loggedInUser: User = {
        id: uuidv4(),
        name: email.split('@')[0],
        email,
        phone: '+91 98765 43210',
        upiId: `${email.split('@')[0]}@upi`,
        createdAt: new Date(),
        pinHash: pin ? hashPin(pin) : hashPin('1234'),
      }
      setUser(loggedInUser)
      localStorage.setItem('payment-app-auth', JSON.stringify(loggedInUser))
      setIsLoading(false)
    } else {
      setIsLoading(false)
      throw new Error('Invalid OTP. Please enter a 6-digit code.')
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('payment-app-auth')
  }

  const refreshUser = () => {
    const savedUser = localStorage.getItem('payment-app-auth')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        // ignore
      }
    }
  }

  const verifyPin = (pin: string): boolean => {
    if (!user || !user.pinHash) return false
    return verifyPinHash(pin, user.pinHash)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser, verifyPin }}>
      {children}
    </AuthContext.Provider>
  )
}