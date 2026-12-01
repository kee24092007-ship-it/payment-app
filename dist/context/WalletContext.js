import { createContext, useContext, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
const initialBalance = 5000; // Starting mock balance
export const WalletContext = createContext(null);
export const useWallet = () => {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within a WalletProvider');
    }
    return context;
};
export const WalletProvider = ({ children, initialBalance = initialBalance }) => {
    const [balance, setBalance] = useState(initialBalance);
    const [transactionHistory, setTransactionHistory] = useState([]);
    const [pendingTransactions, setPendingTransactions] = useState([]);
    // Add a transaction to history
    const addTransaction = (tx) => {
        const newTx = {
            ...tx,
            id: uuidv4(),
            timestamp: new Date(),
        };
        setTransactionHistory(prev => [newTx, ...prev]);
        // Update balance based on transaction type
        setBalance(prev => {
            if (tx.type === 'send' || tx.type === 'bill' || tx.type === 'recharge') {
                return prev - tx.amount;
            }
            else if (tx.type === 'receive' || tx.type === 'refund') {
                return prev + tx.amount;
            }
            return prev;
        });
        setPendingTransactions(prev => [newTx, ...prev.filter(p => p.id !== newTx.id)]);
        return newTx;
    };
    // Update transaction status
    const updateTransactionStatus = (txId, status) => {
        setTransactionHistory(prev => prev.map(tx => tx.id === txId ? { ...tx, status } : tx));
        setPendingTransactions(prev => prev.map(tx => tx.id === txId ? { ...tx, status } : tx));
    };
    // Remove transaction
    const removeTransaction = (txId) => {
        setTransactionHistory(prev => prev.filter(tx => tx.id !== txId));
        setPendingTransactions(prev => prev.filter(tx => tx.id !== txId));
    };
    // Search transactions
    const searchTransactions = (query) => {
        const lowerQuery = query.toLowerCase();
        return transactionHistory.filter(tx => tx.description.toLowerCase().includes(lowerQuery) ||
            tx.UPIRef?.toLowerCase().includes(lowerQuery) ||
            tx.toUser?.upiId.toLowerCase().includes(lowerQuery) ||
            tx.fromUser?.upiId.toLowerCase().includes(lowerQuery));
    };
    // Filter by category
    const filterByCategory = (category) => {
        return transactionHistory.filter(tx => tx.category === category);
    };
    // Get recent transactions
    const getRecentTransactions = (limit = 10) => {
        return transactionHistory
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
            .slice(0, limit);
    };
    return (<WalletContext.Provider value={{
            balance,
            transactionHistory,
            pendingTransactions,
            addTransaction,
            updateTransactionStatus,
            removeTransaction,
            searchTransactions,
            filterByCategory,
            getRecentTransactions,
        }}>
      {children}
    </WalletContext.Provider>);
};
