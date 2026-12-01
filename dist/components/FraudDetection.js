import { useWallet } from '../context/WalletContext';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, ShieldCheck } from 'lucide-react';
export const FraudDetection = () => {
    const { transactionHistory, balance } = useWallet();
    const { user } = useAuth();
    // Detect anomalies in transactions
    const detectAnomalies = (txs) => {
        const anomalies = [];
        const amountThreshold = 10000; // Flag transactions above this amount
        const rapidSpendThreshold = 5; // More than 5 transactions in 5 minutes
        const now = new Date();
        const recentTxs = txs.filter(tx => {
            const txTime = tx.timestamp.getTime();
            return now.getTime() - txTime < 30 * 24 * 60 * 60 * 1000; // Last 30 days
        });
        // 1. Large amount transactions
        const largeTxs = recentTxs.filter(tx => tx.amount >= amountThreshold);
        if (largeTxs.length > 0) {
            anomalies.push({
                id: 'large-amount',
                type: 'large-amount',
                severity: 'high',
                title: 'Large Payment Detected',
                description: `${largeTxs.length} transaction(s) of ₹${amountThreshold}+ detected`,
                timestamp: new Date(),
                action: 'Review',
            });
        }
        // 2. Rapid fire transactions (potential fraud)
        const recentTimestamps = recentTxs
            .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
            .map(tx => tx.timestamp.getTime());
        let rapidCount = 0;
        for (let i = 0; i < recentTimestamps.length; i++) {
            const windowStart = recentTimestamps[i];
            const windowEnd = recentTimestamps[i] + 5 * 60 * 1000; // 5 minutes
            const countInWindow = recentTimestamps.filter(t => t >= windowStart && t <= windowEnd).length;
            if (countInWindow >= rapidSpendThreshold) {
                rapidCount++;
                break;
            }
        }
        if (rapidCount > 0) {
            anomalies.push({
                id: 'rapid-spend',
                type: 'rapid-spend',
                severity: 'high',
                title: 'Rapid Fire Spending',
                description: 'Multiple transactions within 5 minutes may indicate unauthorized activity',
                timestamp: new Date(),
                action: 'Review',
            });
        }
        // 3. Unusual category transactions
        const categories = recentTxs.reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + 1;
            return acc;
        }, {});
        // 4. Out-of-pattern spending (e.g., nighttime transactions)
        const nightTxs = recentTxs.filter(tx => {
            const hour = tx.timestamp.getHours();
            return hour >= 22 || hour <= 6;
        });
        if (nightTxs.length > 0) {
            anomalies.push({
                id: 'night-spending',
                type: 'night-spending',
                severity: 'medium',
                title: 'Unusual Timing',
                description: `${nightTxs.length} transaction(s) outside normal hours (10 PM - 6 AM)`,
                timestamp: new Date(),
                action: 'Review',
            });
        }
        // 5. New payee patterns
        const newPayees = recentTxs.filter(tx => !tx.UPIRef?.includes('established'));
        if (newPayees.length > recentTxs.length * 0.3 && recentTxs.length > 0) {
            anomalies.push({
                id: 'new-payees',
                type: 'new-payees',
                severity: 'medium',
                title: 'New Payee Activity',
                description: 'High number of transactions to new recipients',
                timestamp: new Date(),
                action: 'Verify',
            });
        }
        return anomalies;
    };
    const anomalies = React.useMemo(() => detectAnomalies(transactionHistory), [transactionHistory]);
    // Auto-reset after viewing
    React.useEffect(() => {
        if (anomalies.length > 0) {
            const timer = setTimeout(() => { }, 5000);
        }
    }, [anomalies]);
    return (<div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-border/50">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-green-500"/>
        Fraud Detection
      </h3>

      {anomalies.length === 0 && (<p className="text-gray-500 text-sm">
          No anomalies detected. Your spending patterns look normal.
        </p>)}

      {anomalies.map((anomaly, index) => {
            const severityColor = {
                high: 'bg-red-100 text-red-800',
                medium: 'bg-orange-100 text-orange-800',
                low: 'bg-yellow-100 text-yellow-800',
            }[anomaly.severity];
            const severityIcon = {
                high: 'AlertCircle',
                medium: 'Warning',
                low: 'Info',
            }[anomaly.severity];
            return (<div key={index} className={`p-4 rounded-lg ${severityColor} mb-3 animate-in fade-in-0`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-gray-900">{anomaly.title}</p>
                <p className="text-xs text-gray-500">{anomaly.description}</p>
              </div>
              <div className="flex-shrink-0">
                <div className="w-3 h-3 rounded-full ${severityColor.replace('bg-', '')}"/>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Detected {anomaly.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ago
            </p>
          </div>);
        })}

      {anomalies.length === 0 && (<div className="p-4 rounded-lg bg-green-50 border border-green-200/50 mt-4">
          <p className="text-green-600 text-sm">
            <CheckCircle className="w-4 h-4 mr-1"/> All clear - no fraud detected
          </p>
        </div>)}
    </div>);
};
