import { createContext, useContext, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
const initialExpenses = [];
export const TransactionContext = createContext(null);
export const useTransactionContext = () => {
    const context = useContext(TransactionContext);
    if (!context) {
        throw new Error('useTransactionContext must be used within a TransactionContextProvider');
    }
    return context;
};
export const TransactionContextProvider = ({ children }) => {
    const [groupExpenses, setGroupExpenses] = useState(initialExpenses);
    const addGroupExpense = (expense) => {
        const newExpense = {
            ...expense,
            id: uuidv4(),
            createdAt: new Date(),
        };
        setGroupExpenses(prev => [newExpense, ...prev]);
        return newExpense;
    };
    const updateGroupExpense = (expenseId, updates) => {
        setGroupExpenses(prev => prev.map(expense => expense.id === expenseId ? { ...expense, ...updates } : expense));
    };
    const settleExpense = (expenseId, participantId) => {
        setGroupExpenses(prev => prev.map(expense => {
            const participantIndex = expense.participants.findIndex(p => p.id === participantId);
            if (participantIndex === -1)
                return expense;
            const participant = expense.participants[participantIndex];
            const newParticipants = [...expense.participants];
            newParticipants[participantIndex] = {
                ...participant,
                settled: true,
            };
            // Check if all participants are settled
            const allSettled = newParticipants.every(p => p.settled);
            let settledAt = expense.settledAt;
            if (allSettled && !expense.settledAt) {
                settledAt = new Date();
            }
            return {
                ...expense,
                participants: newParticipants,
                settledAt,
            };
        }));
    };
    const removeGroupExpense = (expenseId) => {
        setGroupExpenses(prev => prev.filter(expense => expense.id !== expenseId));
    };
    const getSettlementSummary = () => {
        let totalOwed = 0;
        let totalSettled = 0;
        const pendingSettlements = [];
        groupExpenses.forEach(expense => {
            expense.participants.forEach(participant => {
                totalOwed += participant.amount;
                if (participant.settled) {
                    totalSettled += participant.amount;
                }
                else {
                    pendingSettlements.push(participant);
                }
            });
        });
        return {
            totalOwed,
            totalSettled,
            pendingSettlements,
        };
    };
    return (<TransactionContext.Provider value={{
            groupExpenses,
            addGroupExpense,
            updateGroupExpense,
            settleExpense,
            removeGroupExpense,
            getSettlementSummary,
        }}>
      {children}
    </TransactionContext.Provider>);
};
