import React, { createContext, useContext, useState, useEffect } from 'react';
import { expenseAPI, savingsAPI } from '../services/api';

const AppContext = createContext();

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within AppProvider');
    }
    return context;
};

export const AppProvider = ({ children }) => {
    const [expenses, setExpenses] = useState([]);
    const [savings, setSavings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch all expenses
    const fetchExpenses = async (params = {}) => {
        try {
            setLoading(true);
            const response = await expenseAPI.getAll(params);
            setExpenses(response.data.data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching expenses:', err);
        } finally {
            setLoading(false);
        }
    };

    // Add expense
    const addExpense = async (expenseData) => {
        try {
            setLoading(true);

            // 1. Create expense
            const response = await expenseAPI.create(expenseData);
            setExpenses([response.data.data, ...expenses]);

            // 2. Auto-deduct from savings
            await autoDeductFromSavings(expenseData.amount);

            setError(null);
            return response.data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Auto-deduct from savings when expense is created
    const autoDeductFromSavings = async (amount) => {
        try {
            // Get active savings sorted by creation date (oldest first)
            const activeSavings = savings
                .filter(s => s.status === 'active')
                .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

            if (activeSavings.length === 0) {
                console.log('No active savings to deduct from');
                return;
            }

            // Deduct from first active saving
            const targetSaving = activeSavings[0];
            const newCurrentAmount = targetSaving.currentAmount - amount;

            // Warn if going negative
            if (newCurrentAmount < 0) {
                console.warn(`Savings "${targetSaving.name}" will go negative: ${newCurrentAmount}`);
            }

            // Update savings via API
            const updateResponse = await savingsAPI.update(targetSaving._id, {
                ...targetSaving,
                currentAmount: newCurrentAmount
            });

            // Update local state
            setSavings(savings.map(sav =>
                sav._id === targetSaving._id ? updateResponse.data.data : sav
            ));

            console.log(`✓ Deducted ${amount} from "${targetSaving.name}". New balance: ${newCurrentAmount}`);
        } catch (err) {
            console.error('Error deducting from savings:', err);
            // Don't throw - expense already created successfully
        }
    };

    // Update expense
    const updateExpense = async (id, expenseData) => {
        try {
            setLoading(true);
            const response = await expenseAPI.update(id, expenseData);
            setExpenses(expenses.map(exp => exp._id === id ? response.data.data : exp));
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Delete expense
    const deleteExpense = async (id) => {
        try {
            setLoading(true);
            await expenseAPI.delete(id);
            setExpenses(expenses.filter(exp => exp._id !== id));
            setError(null);
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Fetch all savings
    const fetchSavings = async (params = {}) => {
        try {
            setLoading(true);
            const response = await savingsAPI.getAll(params);
            setSavings(response.data.data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching savings:', err);
        } finally {
            setLoading(false);
        }
    };

    // Add savings target
    const addSaving = async (savingData) => {
        try {
            setLoading(true);
            const response = await savingsAPI.create(savingData);
            setSavings([...savings, response.data.data]);
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Update savings target
    const updateSaving = async (id, savingData) => {
        try {
            setLoading(true);
            const response = await savingsAPI.update(id, savingData);
            setSavings(savings.map(sav => sav._id === id ? response.data.data : sav));
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Delete savings target
    const deleteSaving = async (id) => {
        try {
            setLoading(true);
            await savingsAPI.delete(id);
            setSavings(savings.filter(sav => sav._id !== id));
            setError(null);
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Add money to savings
    const addMoneyToSaving = async (id, amount) => {
        try {
            setLoading(true);
            const response = await savingsAPI.addMoney(id, amount);
            setSavings(savings.map(sav => sav._id === id ? response.data.data : sav));
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Load initial data
    useEffect(() => {
        fetchExpenses();
        fetchSavings();
    }, []);

    const value = {
        expenses,
        savings,
        loading,
        error,
        fetchExpenses,
        addExpense,
        updateExpense,
        deleteExpense,
        fetchSavings,
        addSaving,
        updateSaving,
        deleteSaving,
        addMoneyToSaving
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
