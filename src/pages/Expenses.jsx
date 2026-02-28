import React, { useState } from 'react';
import ExpenseList from '../components/Expenses/ExpenseList';
import ExpenseForm from '../components/Expenses/ExpenseForm';
import './Expenses.css';

const Expenses = () => {
    const [showForm, setShowForm] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);

    const handleAdd = () => {
        setEditingExpense(null);
        setShowForm(true);
    };

    const handleEdit = (expense) => {
        setEditingExpense(expense);
        setShowForm(true);
    };

    const handleClose = () => {
        setShowForm(false);
        setEditingExpense(null);
    };

    return (
        <div className="page expenses-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">💸 Pengeluaran</h1>
                        <p className="page-description">Kelola dan pantau semua pengeluaran Anda</p>
                    </div>
                    <button className="btn btn-primary btn-lg" onClick={handleAdd}>
                        ➕ Tambah Pengeluaran
                    </button>
                </div>

                <ExpenseList onEdit={handleEdit} />

                <ExpenseForm
                    isOpen={showForm}
                    onClose={handleClose}
                    expense={editingExpense}
                />
            </div>
        </div>
    );
};

export default Expenses;
