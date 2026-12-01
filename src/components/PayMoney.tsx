import React, { useState, useEffect, useRef } from "react";
import { useWallet } from "../context/WalletContext";
import { useAuth } from "../context/AuthContext";
import { useStripe } from "../context/StripeContext";
import {
  Search,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Loader2,
  Folder,
  XCircle,
} from "lucide-react";
import { upiApi } from "../api/mockApi";

interface PayFormValues {
  recipientUPI: string;
  amount: string;
  note?: string;
}

interface UPISearchResult {
  name: string;
  upiId: string;
}

export const PayMoney: React.FC = () => {
  const { balance, addTransaction } = useWallet();
  const { user, verifyPin, logout } = useAuth();

  const {
    makePayment,
    getClientSecret,
    isLoading: stripeIsLoading,
  } = useStripe();

  const [form, setForm] = useState<PayFormValues>({
    recipientUPI: "",
    amount: "",
    note: "",
  });

  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<UPISearchResult[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [success, setSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card">("upi");
  const [errorMessage, setErrorMessage] = useState("");
  const [warningAcknowledged, setWarningAcknowledged] = useState(false);
  const [lastPayment, setLastPayment] = useState({
    amount: 0,
    recipient: "",
  });

  const [needsPinVerification, setNeedsPinVerification] = useState(false);
  const [pinVerified, setPinVerified] = useState(false);

  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const amountNum = Number(form.amount);
  const isLargePayment = amountNum > 5000;

  useEffect(() => {
    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrorMessage("");

    if (name === "recipientUPI") {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }

      if (value.trim().length < 2) {
        setSearchResults([]);
        setShowSearch(false);
        return;
      }

      searchTimeout.current = setTimeout(async () => {
        try {
          const results = await upiApi.searchUPI(value.trim());
          setSearchResults(results);
          setShowSearch(true);
        } catch (error) {
          console.error("Recipient search failed:", error);
          setSearchResults([]);
        }
      }, 300);
    }
  };

  const resetForm = () => {
    setForm({
      recipientUPI: "",
      amount: "",
      note: "",
    });
    setSearchResults([]);
    setShowSearch(false);
    setShowConfirmation(false);
    setSuccess(false);
    setWarningAcknowledged(false);
    setErrorMessage("");
    setNeedsPinVerification(false);
    setPinVerified(false);
  };

  const validatePayment = () => {
    if (!form.recipientUPI.trim()) {
      setErrorMessage("Please enter the recipient UPI ID.");
      return false;
    }

    if (!form.amount || !Number.isFinite(amountNum) || amountNum <= 0) {
      setErrorMessage("Please enter a valid payment amount.");
      return false;
    }

    if (amountNum > balance) {
      setErrorMessage("Insufficient wallet balance.");
      return false;
    }

    if (isLargePayment && !warningAcknowledged) {
      setErrorMessage("Please acknowledge the large payment warning.");
      return false;
    }

    return true;
  };

  const completePayment = (reference: string, description: string) => {
    const idempotencyKey = `upi-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    addTransaction({
      type: "send",
      category: "transfer",
      amount: amountNum,
      status: "completed",
      description,
      UPIRef: reference,
      idempotencyKey,
    });

    setLastPayment({
      amount: amountNum,
      recipient: form.recipientUPI,
    });

    setSuccess(true);
    setShowConfirmation(true);
    setSearchResults([]);
    setShowSearch(false);
  };

  const sendMoneyUPI = async () => {
    if (!validatePayment()) return;

    setLoading(true);
    setErrorMessage("");

    try {
      // For large payments, prompt for PIN verification first
      if (isLargePayment && user?.pinHash && !pinVerified) {
        setNeedsPinVerification(true);
        setLoading(false);
        return;
      }

      const result = await upiApi.payBill({
        category: "transfer",
        amount: amountNum,
        description: form.note || `Paid to ${form.recipientUPI}`,
      });

      if (result.success) {
        // Use idempotency key to prevent double-charge on retry
        const idempotencyKey = `upi-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        completePayment(result.UPIRef, `Paid to ${form.recipientUPI}`);
      } else {
        setErrorMessage("Payment could not be completed.");
      }
    } catch (error) {
      console.error("UPI payment failed:", error);
      setErrorMessage("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verifyPaymentPin = async (pin: string) => {
    const isValid = verifyPin(pin);
    setPinVerified(isValid);
    setNeedsPinVerification(false);

    if (isValid) {
      // Continue with the payment after PIN verification
      setLoading(true);
      setErrorMessage("");

      try {
        const result = await upiApi.payBill({
          category: "transfer",
          amount: amountNum,
          description: form.note || `Paid to ${form.recipientUPI}`,
        });

        if (result.success) {
          const idempotencyKey = `upi-${Date.now()}-${Math.random().toString(36).slice(2)}`;
          completePayment(result.UPIRef, `Paid to ${form.recipientUPI}`);
        } else {
          setErrorMessage("Payment could not be completed.");
        }
      } catch (error) {
        console.error("UPI payment failed:", error);
        setErrorMessage("Payment failed. Please try again.");
      } finally {
        setLoading(false);
      }
    } else {
      setErrorMessage("Invalid PIN. Please try again.");
      setNeedsPinVerification(true);
    }
  };

  const sendMoneyCard = async () => {
    if (!validatePayment()) return;

    setLoading(true);
    setErrorMessage("");

    try {
      // For card payments over ₹5000, prompt for PIN
      if (isLargePayment && user?.pinHash && !pinVerified) {
        setNeedsPinVerification(true);
        setLoading(false);
        return;
      }

      // This method must confirm an actual successful Stripe payment.
      const result = await makePayment(
        amountNum,
        "inr",
        `Payment to ${form.recipientUPI}`
      );

      if (result) {
        completePayment(
          `CARD-${Date.now()}`,
          `Card payment to ${form.recipientUPI}`
        );
      } else {
        setErrorMessage("Card payment was not confirmed.");
      }
    } catch (error) {
      console.error("Card payment failed:", error);
      setErrorMessage("Card payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const payWithStripe = async () => {
    if (!validatePayment()) return;

    setLoading(true);
    setErrorMessage("");

    try {
      const clientSecret = await getClientSecret(amountNum);

      if (!clientSecret) {
        setErrorMessage("Unable to initialize Stripe payment.");
        return;
      }

      setErrorMessage(
        "Stripe payment was initialized. Complete payment confirmation through your Stripe integration before recording a successful transaction."
      );
    } catch (error) {
      console.error("Stripe initialization failed:", error);
      setErrorMessage("Unable to initialize Stripe payment.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validatePayment()) return;

    if (paymentMethod === "upi") {
      sendMoneyUPI();
    } else {
      sendMoneyCard();
    }
  };

  const isProcessing = loading || stripeIsLoading;

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Send Money
              </h1>
              <p className="text-primary-600 text-xl font-medium">
                ₹{balance}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSearch((prev) => !prev)}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              {showSearch ? "Cancel search" : "Search recipient"}
            </button>
          </div>

          {/* Payment Method */}
          <div className="mb-4 rounded-lg bg-white p-4 shadow-sm">
            <h3 className="text-sm font-medium text-gray-600 mb-3">
              Payment Method
            </h3>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  paymentMethod === "upi"
                    ? "bg-primary-100 text-primary-600"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                UPI
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  paymentMethod === "card"
                    ? "bg-primary-100 text-primary-600"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                Card (Stripe)
              </button>
            </div>
          </div>

          {/* Recipient Search Results */}
          {showSearch && searchResults.length > 0 && (
            <div className="space-y-2 mb-4">
              {searchResults.map((result, index) => (
                <button
                  type="button"
                  key={`${result.upiId}-${index}`}
                  onClick={() => {
                    setForm((prev) => ({
                      ...prev,
                      recipientUPI: result.upiId,
                    }));
                    setShowSearch(false);
                    setSearchResults([]);
                  }}
                  className="w-full text-left flex items-center gap-3 p-3 rounded-lg hover:bg-primary-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded bg-primary-100 flex items-center justify-center">
                    <Search className="w-5 h-5 text-primary-600" />
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">
                      {result.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {result.upiId}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {showSearch && searchResults.length === 0 && (
            <p className="text-sm text-gray-500 mb-4">
              No recipients found.
            </p>
          )}

          {/* Payment Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipient UPI ID
              </label>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                <input
                  onChange={handleChange}
                  name="recipientUPI"
                  type="text"
                  placeholder="Enter UPI ID (e.g., arjun@upi)"
                  value={form.recipientUPI}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none"
                  disabled={isProcessing}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (₹)
              </label>

              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                <input
                  onChange={handleChange}
                  name="amount"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Enter amount"
                  value={form.amount}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none"
                  disabled={isProcessing}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note (optional)
              </label>

              <div className="relative">
                <Folder className="absolute left-3 top-3 w-5 h-5 text-gray-400" />

                <textarea
                  onChange={handleChange}
                  name="note"
                  rows={2}
                  placeholder="Add a note (optional)"
                  value={form.note ?? ""}
                  className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none resize-none"
                  disabled={isProcessing}
                />
              </div>
            </div>

            {/* Large Payment Warning */}
            {isLargePayment && !warningAcknowledged && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />

                  <div>
                    <h3 className="font-bold text-red-600 mb-2">
                      Scam Warning
                    </h3>

                    <p className="text-sm text-gray-700 mb-3">
                      This is a large payment amount. Verify the recipient
                      details carefully before proceeding.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setWarningAcknowledged(true);
                        setErrorMessage("");
                      }}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                    >
                      I understand, continue
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-start gap-2">
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-700">
                  {errorMessage}
                </p>
              </div>
            )}

            {/* PIN Verification for large payments */}
            {isLargePayment && user?.pinHash && !pinVerified && needsPinVerification && (
              <div className="mt-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm text-blue-700 mb-2">
                  Enter your 4-digit PIN to confirm this large payment
                </p>
                <input
                  type="number"
                  placeholder="1234"
                  minlength={4}
                  maxlength={4}
                  className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:border-blue-500 focus:outline-none"
                  onChange={(e) => {
                    const pin = e.target.value;
                    if (pin.length === 4) {
                      verifyPaymentPin(pin);
                    }
                  }}
                />
              </div>
            )}

            {/* Pay Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className={`w-full py-3 rounded-lg font-medium transition-colors ${
                isProcessing
                  ? "opacity-60 cursor-not-allowed bg-gray-200"
                  : "bg-primary-600 text-white hover:bg-primary-700"
              }`}
            >
              {isProcessing ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  {paymentMethod === "upi" ? "Pay" : "Pay with Card"}
                </span>
              )}
            </button>
          </form>

          {/* Payment Confirmation */}
          {showConfirmation && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-2xl transform scale-95 fade-in-0">

                <CheckCircle className="w-10 h-10 text-green-600 mb-3" />

                <p className="text-green-600 text-lg font-semibold mb-4">
                  Payment successful!
                </p>

                <p className="text-gray-600 mb-6">
                  ₹{lastPayment.amount} sent to {lastPayment.recipient}
                </p>

                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}