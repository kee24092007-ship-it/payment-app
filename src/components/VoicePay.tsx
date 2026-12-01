import React, { useState } from "react";
import { useWallet } from "../context/WalletContext";
import { useAuth } from "../context/AuthContext";
import { upiApi } from "../api/mockApi";
import { Loader2, Phone, CheckCircle, AlertCircle, Clock } from "lucide-react";

interface VoiceCommand {
  action: "pay" | "request";
  recipient: string;
  amount: number;
  currency: string;
  description: string;
}

export const VoicePay: React.FC = () => {
  const { balance, addTransaction } = useWallet();
  const { user } = useAuth();

  const [listening, setListening] = useState(false);
  const [command, setCommand] = useState<VoiceCommand | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recognizeSpeech = async (commandText: string) => {
    setError(null);
    setCommand(null);
    setResult(null);

    const lower = commandText.toLowerCase();

    // Parse voice commands like "Pay Ravi ₹200" or "Pay Ravi 200 rupees"
    const payRegex = /pay\s+([a-z\s]+?)\s*[₹rs]?\s*(\d+(?:\.\d{1,2})?)/i;
    const payMatch = commandText.match(payRegex);

    if (payMatch) {
      const recipient = payMatch[1].trim();
      const amount = parseFloat(payMatch[2]);
      setCommand({
        action: "pay",
        recipient,
        amount,
        currency: "₹",
        description: `Voice payment to ${recipient}`,
      });
      setResult(`Ready to pay ₹${amount} to ${recipient}`);
    } else {
      setError("Could not parse voice command. Try: 'Pay Ravi ₹200'");
    }
  };

  const handleVoicePay = async () => {
    if (!command) return;

    let recipientUPI = command.recipient;
    let recipientInfo: any = null;

    // Try to find matching user
    const users = [
      { name: "Arjun Patel", upiId: "arjun@upi" },
      { name: "Priya Sharma", upiId: "priya@upi" },
      { name: "Ravi Kumar", upiId: "ravi@upi" },
      { name: "Neha Singh", upiId: "neha@upi" },
    ];

    // Try exact UPI ID match first
    recipientInfo = users.find(u => u.upiId.toLowerCase() === command.recipient.toLowerCase());

    // Try name match
    if (!recipientInfo) {
      recipientInfo = users.find(
        u => u.name.toLowerCase().includes(command.recipient.toLowerCase())
      );
    }

    // Try partial match
    if (!recipientInfo) {
      recipientInfo = users.find(u => u.name.toLowerCase().includes(command.recipient.substring(0, 3).toLowerCase()));
    }

    if (!recipientInfo) {
      setError(`Could not find recipient: ${command.recipient}`);
      setListening(false);
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const result = await upiApi.payBill({
        category: "transfer",
        amount: command.amount,
        description: command.description,
      });

      if (result.success) {
        const idempotencyKey = `voice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        addTransaction({
          type: "send",
          category: "transfer",
          amount: command.amount,
          status: "completed",
          description: command.description,
          UPIRef: result.UPIRef,
          idempotencyKey,
        });

        setResult(`✅ ₹${command.amount} sent to ${recipientInfo.name}`);
        setCommand(null);
        setListening(false);
      } else {
        setError("Payment failed. Please try again.");
      }
    } catch (err) {
      console.error("Voice payment failed:", err);
      setError("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">

          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Voice Payments
          </h1>

          {/* Voice Command Interface */}
          {listening && (
            <div className="border rounded-lg p-8 mb-8 bg-white shadow-sm">
              <div className="h-32 flex items-center justify-center text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin mr-2" />
                <span>Listening...</span>
              </div>
              <p className="text-sm mt-2 text-center text-gray-500">
                Say "Pay Ravi ₹200" or "Request ₹100 from Priya"
              </p>
            </div>
          )}

          {/* Command Display */}
          {command && (
            <div className="mb-6 p-6 rounded-lg bg-primary-50 border border-primary-200">
              <p className="font-medium text-gray-900">
                Heard: <span className="text-primary-600">{command.recipient} ₹{command.amount}</span>
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Pay
              </p>
            </div>
          )}

          {/* Result/Error */}
          {result && (
            <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200">
              <p className="text-green-600 font-medium">
                {result}
              </p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200">
              <p className="text-red-600 font-medium">
                {error}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <button
              onClick={() => setListening(true)}
              disabled={listening}
              className={`py-3 rounded-lg font-medium transition-colors ${
                listening ? "bg-gray-200 text-gray-500 opacity-80" : "bg-primary-600 text-white hover:bg-primary-700"
              }`}
            >
              {listening ? "Listening..." : "Listen for Voice Command"}
            </button>

            {command && (
              <button
                onClick={handleVoicePay}
                disabled={!command}
                className={`py-3 rounded-lg font-medium transition-colors bg-green-600 text-white hover:bg-green-700`}
              >
                Confirm & Pay
              </button>
            )}

            {command && (
              <button
                onClick={() => setCommand(null)}
                className={`py-3 rounded-lg font-medium transition-colors bg-gray-200 text-gray-600 hover:bg-gray-300`}
              >
                Cancel
              </button>
            )}
          </div>

          {/* Quick Commands Section */}
          <div className="mt-8 p-6 rounded-lg bg-white shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Voice Commands</h3>
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() => {
                  setCommand({
                    action: "pay",
                    recipient: "Arjun",
                    amount: 100,
                    currency: "₹",
                    description: "Voice payment to Arjun",
                  });
                  setResult("Set: Pay ₹100 to Arjun");
                }}
                className={`p-3 rounded-lg bg-primary-50 border border-primary-200 hover:bg-primary-100 transition-colors cursor-pointer`}
              >
                <p className="text-sm font-medium">Pay Arjun ₹100</p>
                <p className="text-xs text-gray-500">Say: "Pay Arjun ₹100"</p>
              </div>

              <div
                onClick={() => {
                  setCommand({
                    action: "pay",
                    recipient: "Priya",
                    amount: 200,
                    currency: "₹",
                    description: "Voice payment to Priya",
                  });
                  setResult("Set: Pay ₹200 to Priya");
                }}
                className={`p-3 rounded-lg bg-primary-50 border border-primary-200 hover:bg-primary-100 transition-colors cursor-pointer`}
              >
                <p className="text-sm font-medium">Pay Priya ₹200</p>
                <p className="text-xs text-gray-500">Say: "Pay Priya ₹200"</p>
              </div>

              <div
                onClick={() => {
                  setCommand({
                    action: "pay",
                    recipient: "Ravi",
                    amount: 500,
                    currency: "₹",
                    description: "Voice payment to Ravi",
                  });
                  setResult("Set: Pay ₹500 to Ravi");
                }}
                className={`p-3 rounded-lg bg-primary-50 border border-primary-200 hover:bg-primary-100 transition-colors cursor-pointer`}
              >
                <p className="text-sm font-medium">Pay Ravi ₹500</p>
                <p className="text-xs text-gray-500">Say: "Pay Ravi ₹500"</p>
              </div>

              <div
                onClick={() => {
                  setCommand({
                    action: "request",
                    recipient: "Ravi",
                    amount: 500,
                    currency: "₹",
                    description: "Voice request from Ravi",
                  });
                  setResult("Set: Request ₹500 from Ravi");
                }}
                className={`p-3 rounded-lg bg-primary-50 border border-primary-200 hover:bg-primary-100 transition-colors cursor-pointer`}
              >
                <p className="text-sm font-medium">Request Ravi ₹500</p>
                <p className="text-xs text-gray-500">Say: "Request ₹500 from Ravi"</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}