import { useWallet } from "../context/WalletContext";
import { useAuth } from "../context/AuthContext";
import { useStripe } from "../context/StripeContext";
import { Search, CreditCard, AlertCircle, CheckCircle, Loader2, Folder, } from "lucide-react";
import { upiApi } from "../api/mockApi";
export const PayMoney = () => {
    const { balance } = useWallet();
    const { user } = useAuth();
    const { addTransaction } = useWallet();
    const { searchTransactions } = useWallet();
    const { makePayment, getClientSecret, isLoading: stripeIsLoading, } = useStripe();
    const [form, setForm] = React.useState({
        recipientUPI: "",
        amount: "",
        note: undefined,
    });
    const [loading, setLoading] = React.useState(false);
    const [searchResults, setSearchResults] = React.useState([]);
    const [showSearch, setShowSearch] = React.useState(false);
    const [showConfirmation, setShowConfirmation] = React.useState(false);
    const [success, setSuccess] = React.useState(false);
    const [stripeLoading, setStripeLoading] = React.useState(false);
    const [paymentMethod, setPaymentMethod] = React.useState("upi");
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };
    const searchRecipients = async (query) => {
        if (query.length < 2) {
            setSearchResults([]);
            return;
        }
        const results = await upiApi.searchUPI(query);
        setSearchResults(results);
        setShowSearch(true);
    };
    const sendMoneyUPI = async () => {
        if (!form.recipientUPI || !form.amount)
            return;
        const amountNum = Number(form.amount);
        if (amountNum <= 0 || amountNum > balance)
            return;
        setLoading(true);
        setSuccess(false);
        try {
            const result = await upiApi.payBill({
                category: "transfer",
                amount: amountNum,
                description: form.note || `Paid to ${form.recipientUPI}`,
            });
            if (result.success) {
                addTransaction({
                    type: "send",
                    category: "transfer",
                    amount: amountNum,
                    status: "completed",
                    description: `Paid to ${form.recipientUPI}`,
                    UPIRef: result.UPIRef,
                });
                setSuccess(true);
                setShowConfirmation(false);
                setForm({ recipientUPI: "", amount: "", note: undefined });
                setSearchResults([]);
                setShowSearch(false);
            }
        }
        catch (error) {
            console.error("Payment failed:", error);
        }
        finally {
            setLoading(false);
        }
    };
    const sendMoneyCard = async (amount) => {
        setStripeLoading(true);
        await makePayment(amount, "inr", `Payment to ${form.recipientUPI || "Recipient"}`);
        // Simulate success for demo
        addTransaction({
            type: "send",
            category: "transfer",
            amount: amount,
            status: "completed",
            description: `Card payment to ${form.recipientUPI || "Recipient"}`,
            UPIRef: `CARD-${Date.now()}`,
        });
        setStripeLoading(false);
        setSuccess(true);
        setShowConfirmation(false);
        setForm({ recipientUPI: "", amount: "", note: undefined });
        setSearchResults([]);
        setShowSearch(false);
    };
    const payWithStripe = async (amount) => {
        setStripeLoading(true);
        const clientSecret = await getClientSecret(amount);
        setStripeLoading(false);
        if (clientSecret && confirm(`Pay ₹${amount} with Stripe?`)) {
            addTransaction({
                type: "send",
                category: "transfer",
                amount: amount,
                status: "completed",
                description: "Stripe card payment",
                UPIRef: `STRIPE-${Date.now()}`,
            });
            setSuccess(true);
            setShowConfirmation(false);
            setForm({ recipientUPI: "", amount: "", note: undefined });
            setSearchResults([]);
            setShowSearch(false);
        }
    };
    const searchRecipientsDebounced = (fn, wait) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn(...args), wait);
        };
    };
    const debouncedSearch = searchRecipientsDebounced(searchRecipients, 300);
    return (<div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Send Money
              <span className="text-primary-600 text-xl font-medium">
                ₹{balance}
              </span>
            </h1>
            <button onClick={() => setShowSearch(!showSearch)} className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
              {showSearch ? "Cancel search" : "Search recipient"}
            </button>
          </div>

          <div className="mb-4 rounded-lg bg-white p-4 shadow-sm">
            <h3 className="text-sm font-medium text-gray-600 mb-3">
              Payment Method
            </h3>
            <div className="flex gap-2">
              <button onClick={() => setPaymentMethod("upi")} className={`py-2 rounded-lg text-sm font-medium transition-colors ${paymentMethod === "upi" ? "bg-primary-100 text-primary-600" : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"}`}>
                UPI
              </button>
              <button onClick={() => setPaymentMethod("card")} className={`py-2 rounded-lg text-sm font-medium transition-colors ${paymentMethod === "card" ? "bg-primary-100 text-primary-600" : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"}`}>
                Card (Stripe)
              </button>
            </div>
          </div>

          {showSearch && searchResults.length > 0 && (<div className="space-y-2 mb-4">
              {searchResults.map((result, index) => (<div key={index} onClick={() => {
                    setForm((prev) => ({
                        ...prev,
                        recipientUPI: result.upiId,
                    }));
                    setShowSearch(false);
                    setSearchResults([]);
                }} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-primary-50 transition-colors">
                  <div className="w-10 h-10 rounded bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <Search className="w-5 h-5 text-primary-600"/>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{result.name}</p>
                    <p className="text-sm text-gray-500">{result.upiId}</p>
                  </div>
                </div>))}
            </div>)}

          {showSearch && searchResults.length === 0 && (<p className="text-sm text-gray-500 mt-2">No recipients found</p>)}

          <form onSubmit={(e) => {
            e.preventDefault();
            if (paymentMethod === "upi")
                sendMoneyUPI();
            else if (paymentMethod === "card" && form.amount)
                sendMoneyCard(Number(form.amount));
        }} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipient UPI ID
              </label>
              <div className="relative">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <input onChange={handleChange} name="recipientUPI" type="text" placeholder="Enter UPI ID (e.g., arjun@upi)" value={form.recipientUPI} className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors" disabled={loading}/>
              </div>
              {showSearch && (<p className="text-xs text-gray-500 mt-1">
                  Searching for: {form.recipientUPI}
                </p>)}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (₹)
              </label>
              <div className="relative">
                <CreditCard className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <input onChange={handleChange} name="amount" type="number" min="1" placeholder="Enter amount" value={form.amount} className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors" disabled={loading}/>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note (optional)
              </label>
              <div className="relative">
                <Folder className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <textarea onChange={handleChange} name="note" rows={2} placeholder="Add a note (optional)" value={form.note ?? ""} className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:border-primary-500 focus:outline-none transition-colors resize-none" disabled={loading}></textarea>
              </div>
            </div>

            <button type="submit" disabled={loading || stripeIsLoading} className={`w-full py-3 rounded-lg font-medium transition-colors ${loading || stripeIsLoading ? "opacity-60 cursor-not-allowed bg-gray-200" : "bg-primary-600 text-white hover:bg-primary-700"}`}>
              {loading || stripeIsLoading ? ("Processing...") : paymentMethod === "upi" ? (<span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4"/>
                  Pay
                </span>) : (<span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4"/>
                  Pay with Card
                </span>)}
            </button>
          </form>

          {showConfirmation && (<div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-2xl transform scale-95 animate-in fade-in-0">
                <p className="text-green-600 text-lg mb-4">
                  <CheckCircle className="w-8 h-8"/>
                  Payment successful!
                </p>
                <p className="text-gray-600 mb-6">
                  ₹{form.amount} sent to {form.recipientUPI}
                </p>
                <div className="flex gap-3">
                  <button onClick={() => setShowConfirmation(false)} className="flex-1 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">
                    Cancel
                  </button>
                  <button onClick={() => {
                setShowConfirmation(false);
                setSuccess(false);
                setForm({
                    recipientUPI: "",
                    amount: "",
                    note: undefined,
                });
                setSearchResults([]);
                setShowSearch(false);
            }} className="flex-1 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors">
                    Done
                  </button>
                </div>
              </div>
            </div>)}

          {!success &&
            form.amount &&
            Number(form.amount) > 5000 &&
            !showSearch &&
            !showConfirmation && (<div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-2xl transform scale-100 animate-in fade-in-0" style={{ maxWidth: "480px" }}>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-red-100 flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-6 h-6 text-red-600"/>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-red-600 mb-2">
                        ⚠️ Scam Warning
                      </h3>
                      <p className="text-gray-600 mb-4">
                        This is a large payment amount. Please verify the
                        recipient details carefully before proceeding.
                      </p>
                      <p className="text-sm text-gray-500">
                        UPI will not reverse payments automatically.
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex gap-3">
                    <button onClick={() => { }} className="flex-1 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">
                      I understand, continue
                    </button>
                    <button onClick={() => setShowConfirmation(true)} className="flex-1 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors">
                      Cancel payment
                    </button>
                  </div>
                </div>
              </div>)}
        </div>
      </main>
    </div>);
};
