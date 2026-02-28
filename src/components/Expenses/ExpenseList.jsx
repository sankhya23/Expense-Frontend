import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, getCategoryColor, getCategoryEmoji } from '../../utils/helpers';
import './ExpenseList.css';

const ExpenseList = ({ onEdit }) => {
    const { expenses, deleteExpense } = useApp();
    const [filter, setFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const filteredExpenses = expenses.filter(expense => {
        const matchesSearch = expense.title.toLowerCase().includes(filter.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || expense.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const categories = ['All', 'Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Other'];

    const handleDelete = async (id, title) => {
        if (window.confirm(`Hapus pengeluaran "${title}"?`)) {
            try {
                await deleteExpense(id);
            } catch (error) {
                alert('Gagal menghapus data');
            }
        }
    };

    const totalFiltered = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    return (
        <div className="expense-list">
            <div className="list-controls">
                <input
                    type="text"
                    placeholder="Cari pengeluaran..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="search-input"
                />

                <div className="category-filters">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`filter-btn ${categoryFilter === cat ? 'active' : ''}`}
                            onClick={() => setCategoryFilter(cat)}
                        >
                            {cat !== 'All' && getCategoryEmoji(cat)} {cat}
                        </button>
                    ))}
                </div>
            </div>

            {filteredExpenses.length > 0 && (
                <div className="list-summary">
                    <span>Menampilkan {filteredExpenses.length} pengeluaran</span>
                    <span className="summary-total">Total: {formatCurrency(totalFiltered)}</span>
                </div>
            )}

            {filteredExpenses.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📭</span>
                    <p>Tidak ada pengeluaran ditemukan</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Judul</th>
                                <th>Kategori</th>
                                <th>Jumlah</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredExpenses.map(expense => (
                                <tr key={expense._id}>
                                    <td className="date-cell">{formatDate(expense.date)}</td>
                                    <td>
                                        <div className="expense-title">{expense.title}</div>
                                        {expense.notes && <div className="expense-notes">{expense.notes}</div>}
                                    </td>
                                    <td>
                                        <span
                                            className="category-badge"
                                            style={{
                                                backgroundColor: `${getCategoryColor(expense.category)}20`,
                                                color: getCategoryColor(expense.category)
                                            }}
                                        >
                                            {getCategoryEmoji(expense.category)} {expense.category}
                                        </span>
                                    </td>
                                    <td className="amount-cell">{formatCurrency(expense.amount)}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn btn-sm btn-outline"
                                                onClick={() => onEdit(expense)}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => handleDelete(expense._id, expense.title)}
                                            >
                                                🗑️ Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ExpenseList;
