import React, { createContext, useContext, useState } from 'react'

export interface PaymentIntent {
  id: string
  amount: number
  currency: 'inr' | 'usd'
  status: 'pending' | 'succeeded' | 'failed'
  upi_ref?: string
}

export interface StripeContextType {
  makePayment: (amount: number, currency: 'inr' | 'usd', description: string) => Promise<PaymentIntent | null>
  getClientSecret: (amount: number) => Promise<string | null>
  isLoading: boolean
  error: string | null
}

const StripeContext = createContext<StripeContextType | undefined>(undefined)

export const useStripe = (): StripeContextType => {
  const context = useContext(StripeContext)
  if (!context) {
    throw new Error('useStripe must be used within a StripeProvider')
  }
  return context
}

export const StripeProvider: React.FC<{
  children: React.ReactNode
  publishableKey: string
}> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Simulate Stripe backend call
  const makePayment = async (amount: number, currency: 'inr' | 'usd', description: string): Promise<PaymentIntent | null> => {
    setIsLoading(true)
    setError(null)

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800))

    try {
      // Mock successful payment intent
      return {
        id: `pi_${Date.now()}`,
        amount: amount,
        currency: currency,
        status: 'succeeded',
        upi_ref: `UPI_${Date.now()}`,
      }
    } catch (err: any) {
      setError(err.message)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const getClientSecret = async (amount: number): Promise<string | null> => {
    setIsLoading(true)
    setError(null)

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))

    return `cs_test_${Date.now()}`
  }

  return (
    <StripeContext.Provider value={{ makePayment, getClientSecret, isLoading, error }}>
      {children}
    </StripeContext.Provider>
  )
}