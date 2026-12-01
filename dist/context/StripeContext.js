import { createContext, useContext, useState, useEffect } from 'react';
const StripeContext = createContext(undefined);
export const useStripe = () => {
    const context = useContext(StripeContext);
    if (!context) {
        throw new Error('useStripe must be used within a StripeProvider');
    }
    return context;
};
export const StripeProvider = ({ children, publishableKey }) => {
    const [stripe, setStripe] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    // Load Stripe.js
    useEffect(() => {
        import('stripe').then(module => {
            const stripeInstance = module.default(publishableKey);
            setStripe(stripeInstance);
            setIsLoading(false);
        }).catch(err => {
            setError(err.message);
            setIsLoading(false);
        });
    }, [publishableKey]);
    const loadStripe = async () => {
        if (!stripe) {
            await import('stripe').then(module => {
                setStripe(module.default(publishableKey));
            });
        }
        return stripe;
    };
    const makePayment = async (amount, currency, description) => {
        if (!stripe)
            return null;
        setIsLoading(true);
        setError(null);
        try {
            const paymentIntent = await stripe.paymentIntents.create({
                amount: amount * 100, // Convert to smallest currency unit
                currency: currency,
                metadata: {
                    description: description,
                },
            });
            return {
                id: paymentIntent.id,
                amount: paymentIntent.amount / 100,
                currency: paymentIntent.currency,
                status: paymentIntent.status,
                upi_ref: paymentIntent.metadata.description,
            };
        }
        catch (err) {
            setError(err.message);
            return null;
        }
        finally {
            setIsLoading(false);
        }
    };
    const getClientSecret = async (amount) => {
        if (!stripe)
            return null;
        setIsLoading(true);
        setError(null);
        try {
            const { client_secret } = await stripe.paymentIntents.create({
                amount: amount * 100,
                currency: 'inr',
                automatic_payment_methods: {
                    enabled: true,
                },
            });
            return client_secret;
        }
        catch (err) {
            setError(err.message);
            return null;
        }
        finally {
            setIsLoading(false);
        }
    };
    if (!stripe && !isLoading) {
        return { loadStripe, makePayment, getClientSecret, isLoading: false, error: 'Stripe failed to load' };
    }
    return { loadStripe, makePayment, getClientSecret, isLoading, error };
};
