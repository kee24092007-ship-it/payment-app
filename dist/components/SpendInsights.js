import { useWallet } from '../context/WalletContext';
import { useAuth } from '../context/AuthContext';
import { Loader2, TrendingUp, GraduationCap, Clock, CheckCircle } from 'lucide-react';
export const SpendInsights = () => {
    const { transactionHistory, balance } = useWallet();
    const { user } = useAuth();
    // Compute monthly summaries
    const getMonthlySummary = () => {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).getTime();
        const monthlyTxs = transactionHistory.filter(tx => {
            const txTime = tx.timestamp.getTime();
            return txTime >= monthStart && txTime <= monthEnd;
        });
        const byCategory = monthlyTxs.reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
            return acc;
        }, {});
        const byType = monthlyTxs.reduce((acc, tx) => {
            acc[tx.type] = (acc[tx.type] || 0) + tx.amount;
            return acc;
        }, {});
        const totalSpent = monthlyTxs
            .filter(tx => tx.type === 'send' || tx.type === 'bill' || tx.type === 'recharge')
            .reduce((sum, tx) => sum + tx.amount, 0);
        const totalReceived = monthlyTxs
            .filter(tx => tx.type === 'receive' || tx.type === 'refund')
            .reduce((sum, tx) => sum + tx.amount, 0);
        return {
            monthlyTxs,
            byCategory,
            byType,
            totalSpent,
            totalReceived,
            netFlow: totalReceived - totalSpent,
        };
    };
    const summary = React.useMemo(getMonthlySummary, [transactionHistory]);
    // Generate insights
    const generateInsights = () => {
        const insights = [];
        // Overspending alert
        if (summary.byCategory.shopping && summary.byCategory.shopping > 3000) {
            insights.push({
                id: 'overspending',
                title: 'Overspending Alert',
                description: `You've spent ₹${summary.byCategory.shopping.toLocaleString()} on shopping this month`,
                amount: summary.byCategory.shopping,
                category: 'shopping',
                icon: Loader2,
                color: 'bg-red-500',
                trend: 'up',
                timeframe: 'monthly',
            });
        }
        // Income vs spending
        if (summary.byType.income && summary.byType.send) {
            const ratio = (summary.byType.send / summary.byType.income) * 100;
            if (ratio > 50) {
                insights.push({
                    id: 'income-ratio',
                    title: 'High Spending Ratio',
                    description: `₹${summary.byType.send.toLocaleString()} spent of ₹${summary.byType.income.toLocaleString()} earned (${ratio.toFixed(1)}%)`,
                    amount: summary.byType.send,
                    category: 'transfer',
                    icon: TrendingUp,
                    color: 'bg-orange-500',
                    trend: 'up',
                    timeframe: 'monthly',
                });
            }
        }
        // Cash flow forecast - will run short
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const currentDay = now.getDate();
        const dailySpend = summary.byType.send / daysInMonth;
        const remainingDays = daysInMonth - currentDay;
        const projectedBalance = balance - dailySpend * remainingDays;
        if (projectedBalance < 500 && remainingDays > 0) {
            insights.push({
                id: 'cash-flow',
                title: 'Cash Flow Forecast',
                description: ` projected balance of ₹${projectedBalance.toLocaleString()} by month-end (₹${dailySpend.toLocaleString()} daily spend)`,
                amount: projectedBalance,
                category: 'budget',
                icon: Clock,
                color: 'bg-red-500',
                trend: 'down',
                timeframe: 'weekly',
            });
        }
        // Weekly budget nudge (student mode)
        if (remainingDays > 0 && projectedBalance < balance * 0.3) {
            insights.push({
                id: 'student-budget',
                title: 'Student Budget Mode',
                description: `You've spent ${((1 - projectedBalance / balance) * 100).toFixed(1)}% of your balance. Consider weekly limits.`,
                amount: projectedBalance,
                category: 'budget',
                icon: GraduationCap,
                color: 'bg-indigo-500',
                trend: 'down',
                timeframe: 'weekly',
            });
        }
        // Positive insights
        if (summary.netFlow > 0) {
            insights.push({
                id: 'surplus',
                title: 'Positive Cash Flow',
                description: `You're ahead by ₹${summary.netFlow.toLocaleString()} this month`,
                amount: summary.netFlow,
                category: 'income',
                icon: CheckCircle,
                color: 'bg-green-500',
                trend: 'down',
                timeframe: 'monthly',
            });
        }
        return insights;
    };
    const insights = React.useMemo(generateInsights, [summary, balance]);
    return (<div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-border/50">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-green-500"/>
        Spend Insights
      </h3>

      {insights.length === 0 && (<p className="text-gray-500 text-sm">
          No insights available yet. Start making transactions to generate insights.
        </p>)}

      {insights.map((insight, index) => {
            const trendColor = {
                up: 'bg-red-100 text-red-800',
                down: 'bg-green-100 text-green-800',
                neutral: 'bg-gray-100 text-gray-700',
            }[insight.trend];
            const trendIcon = {
                up: 'AlertCircle',
                down: 'CheckCircle',
                neutral: 'Info',
            }[insight.trend];
            return (<div key={index} className={`p-4 rounded-lg ${trendColor} mb-3 animate-in fade-in-0`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-gray-900">{insight.title}</p>
                <p className="text-xs text-gray-500">{insight.description}</p>
              </div>
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center">
                <trendIcon className={`w-4 h-4 ${trendColor.replace('bg-', '')}`}/>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {insight.timeframe} • {insight.amount.toLocaleString()}₹
            </p>
          </div>);
        })}

      {insights.length === 0 && (<div className="p-4 rounded-lg bg-green-50 border border-green-200/50 mt-4">
          <p className="text-green-600 text-sm">
            <CheckCircle className="w-4 h-4 mr-1"/> No concerns this period
          </p>
        </div>)}
    </div>);
};
