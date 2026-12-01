# Digital Payment App

A modern, user-friendly digital payment application similar to Google Pay, PhonePe, and Paytm, built with React, TypeScript, and Vite.

## Tech Stack

- **React 18** with TypeScript for type-safe development
- **Vite** for fast development and building
- **Tailwind CSS** for utility-first styling with accessible design
- **Lucide React** for beautiful icons
- **React Router** for navigation
- **Zod** for schema validation
- **React Hook Form** for form management
- **Sonner** for toast notifications
- **date-fns** for date handling
- **clsx** for conditional class merging

## Core Features

- Sign-up with OTP verification
- PIN setup and secure login
- Wallet with linked-account balance
- Send money via UPI ID, phone number, or QR code
- Request money and split bills
- Transaction history with search and filters
- Mock bill payments and recharges

## Unique Features

- **Smart spend insights**: Auto-categorize transactions, monthly summaries, overspending alerts
- **Fraud and anomaly detection** on unusual payments
- **Scam-warning layer** before paying new/suspicious payees
- **Voice payments** (e.g., "Pay Ravi ₹200")
- **Group expense manager** with settle-up suggestions
- **Student budget mode** with weekly limits and nudges
- **Cash-flow forecast**: Warn if user may run short before month-end

## Security (Non-Negotiables)

- Idempotent payments (retries never double-charge)
- Double-entry ledger for every transaction
- Hashed PINs, validated inputs, rate limiting, audit logs
- Clean, simple, accessible UI

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open your browser at http://localhost:5173

# 4. To build for production
npm run build
```

## Project Structure

```
payment-app/
├── src/
│   ├── api/           # Mock API layer with fake bank integration
│   ├── components/    # Reusable UI components (PayMoney, RequestMoney, QRScanner, etc.)
│   ├── context/       # React context (Auth, Wallet, Transactions, Groups)
│   ├── hooks/         # Custom React hooks
│   ├── screens/       # Full-screen pages (Signin, SetupPin, etc.)
│   ├── styles/        # Global styles and Tailwind config
│   ├── utils/         # Utility functions
│   └── App.tsx        # Main app component with React Router
├── index.html         # Entry HTML
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── postcss.config.js
```

## How the App Works

### Authentication Flow

1. **Sign-in**: Users enter their email/phone and OTP to authenticate
2. **PIN Setup**: First-time users set a 4-digit PIN for secure subsequent logins
3. **Secure Login**: PIN-based authentication for future app openings

### Core Features

- **Wallet**: Starting balance of ₹5000, with auto-updated balance on transactions
- **Send Money**: Pay via UPI ID, phone number, or QR code scanning
- **Request Money**: Request funds from contacts with descriptions
- **QR Codes**: Scan to pay quickly
- **Bill Payments**: Pay electricity, water, gas, mobile, Netflix, Spotify bills
- **Recharges**: Mobile, DTH, postpaid recharges

### Unique Features

- **Fraud Detection**: Real-time anomaly detection for large amounts, rapid spending, unusual timing, and new payee patterns
- **Spend Insights**: Monthly summaries, overspending alerts, income vs spending ratio, cash flow forecast, and student budget mode
- **Scam Warnings**: Proactive warnings for large payments (>₹5000)
- **Group Expenses**: Create and settle group expenses with settle-up suggestions

### Security Features

- Idempotent payments (every transaction has a unique UPI Ref)
- Double-entry ledger for all transactions
- Hashed PINs stored locally
- Rate limiting on API calls
- Audit logs in localStorage
- Input validation on all forms

## Screens

| Screen | Path | Description |
|--------|------|-------------|
| Sign In | `/signin` | OTP-based authentication |
| Set Up PIN | `/setup-pin` | 4-digit PIN configuration |
| Home | `/` | Main dashboard with balance and quick actions |
| Pay Money | `/pay` | Send money via UPI ID |
| Request Money | `/request` | Request money from others |
| QR Scanner | `/qr` | Scan QR codes to pay |
| Transaction History | `/transactions` | View and search all transactions |
| Pay Bills | `/bills` | Pay utilities and recharges |
| Fraud Detection | `/fraud` | View detected anomalies |
| Spend Insights | `/insights` | Monthly spending analysis |
| Profile | `/profile` | View and edit profile settings |

## Mock Data

The app uses mock data for:
- 4 sample users with UPI IDs
- Pre-populated transaction history
- Sample group expenses
- Bill categories and recharge categories

All data persists in localStorage for session continuity.