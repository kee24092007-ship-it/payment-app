import { useWallet } from '../context/WalletContext'
import { useAuth } from '../context/AuthContext'
import { Loader2, Phone, QrCode, CheckCircle, Clock, CurrencyDollar } from 'lucide-react'
import { upiApi } from '../api/mockApi'

interface QRScanResult {
  upiId: string
  name: string
  phone: string
}

export const QRScanner: React.FC = () => {
  const { balance } = useWallet()
  const { user } = useAuth()
  const { addTransaction } = useWallet()

  const [scanning, setScanning] = React.useState(false)
  const [scanResult, setScanResult] = React.useState<QRScanResult | null>(null)
  const [showConfirmation, setShowConfirmation] = React.useState(false)
  const [success, setSuccess] = React.useState(false)

  const scanQRCode = async (qrData: string) => {
    setScanning(true)

    // Parse QR code data (format: upi://pay?upiId=name@upi&amount=₹XX)
    const upiMatch = qrData.match(/upiId=([^&]+)/)
    const amountMatch = qrData.match(/amount=₹?([0-9.]+)/)

    if (!upiMatch) {
      setScanning(false)
      return
    }

    const upiId = upiMatch[1]
    const amount = amountMatch ? Number(amountMatch[1]) : null

    // Look up the user
    const recipient = await upiApi.getUPIById(upiId)

    if (!recipient) {
      setScanning(false)
      return
    }

    setScanResult({
      upiId: recipient.upiId,
      name: recipient.name,
      phone: recipient.phone,
    })

    setScanning(false)

    // Auto-fill form and show confirmation
    setShowConfirmation(true)
  }

  const confirmPayment = async () => {
    if (!scanResult) return

    setLoading(true)
    setSuccess(false)

    try {
      const result = await upiApi.payBill({
        category: 'transfer',
        amount: scanResult ? 0 : 0, // Will be set from QR
        description: `QR Code payment to ${scanResult?.name}`,
      })

      if (result.success) {
        addTransaction({
          type: 'send',
          category: 'transfer',
          amount: scanResult ? 100 : 0, // placeholder
          status: 'completed',
          description: `QR payment to ${scanResult?.name}`,
          UPIRef: result.UPIRef,
        })

        setSuccess(true)
        setShowConfirmation(false)
      }
    } catch (error) {
      console.error('QR payment failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="p-4 md:p-6">
        <div className="max-w-7xl mx-auto">

          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Scan QR Code
          </h1>

          {/* QR Code scanning area */}
          <div className="border rounded-lg p-6 mb-8 bg-white">
            {scanning ? (
              <div className="h-64 flex items-center justify-center text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="ml-2">Scanning QR code...</span>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 mb-4">
                  Align the QR code within the frame
                </p>
                <div className="relative">
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg h-64 w-full flex items-center justify-center mb-4"
                    style={{ minHeight: '120px' }}
                  >
                    <QrCode className="w-16 h-16 text-primary-400" />
                    <p className="text-center text-gray-400 text-sm mt-2">
                      Scan QR code
                    </p>
                  </div>
                  <input
                    type="text"
                    onChange={e => scanQRCode(e.target.value)}
                    placeholder="Or paste UPI link here"
                    className="absolute inset-0 rounded-lg pointer-events-none opacity-0"
                    aria-label="Paste QR code data"
                  />
                </div>
              </div>
            )}

            {/* Scan result preview */}
            {scanResult && (
              <div className="mt-6 p-4 rounded-lg bg-primary-50 border border-primary-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <QrCode className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{scanResult.name}</p>
                    <p className="text-sm text-gray-500">{scanResult.upiId}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Amount: <span className="font-medium" id="qr-amount">Enter amount</span> ₹
                </p>
                <button
                  onClick={() => setShowConfirmation(true)}
                  className="mt-3 w-full py-2 rounded-lg bg-primary-600 text-white text-sm hover:bg-primary-700 transition-colors"
                >
                  Pay ₹{scanResult ? '100' : '0'} to {scanResult?.name}
                </button>
              </div>
            )}
          </div>

          {/* Confirmation modal */}
          {showConfirmation && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
              <div
                className="bg-white rounded-lg p-6 max-w-sm w-full shadow-2xl transform scale-95 animate-in fade-in-0"
                style={{ maxWidth: '480px' }}
              >
                <p className="text-green-600 text-lg mb-4">
                  <CheckCircle className="w-8 h-8" />
                  Payment successful!
                </p>
                <p className="text-gray-600 mb-4">
                  ₹100 sent to {scanResult?.name}
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  UPI Ref: UPI-{Date.now()}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowConfirmation(false)}
                    className="flex-1 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}