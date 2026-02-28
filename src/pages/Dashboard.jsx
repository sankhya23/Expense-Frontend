import React from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, getCategoryColor, getCategoryEmoji } from '../utils/helpers';
import './Dashboard.css';
import './Expenses.css';

const Dashboard = () => {
    const { expenses, savings } = useApp();

    // Calculate total expenses
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Calculate expenses by category
    const expensesByCategory = expenses.reduce((acc, exp) => {
        if (!acc[exp.category]) {
            acc[exp.category] = 0;
        }
        acc[exp.category] += exp.amount;
        return acc;
    }, {});

    const categoryData = Object.entries(expensesByCategory)
        .map(([category, amount]) => ({
            category,
            amount,
            percentage: totalExpenses > 0 ? (amount / totalExpenses * 100).toFixed(1) : 0
        }))
        .sort((a, b) => b.amount - a.amount);

    // Savings statistics
    const totalSavingsTarget = savings.reduce((sum, s) => sum + s.targetAmount, 0);
    const totalSaved = savings.reduce((sum, s) => sum + s.currentAmount, 0);
    const savingsProgress = totalSavingsTarget > 0 ? Math.round((totalSaved / totalSavingsTarget) * 100) : 0;

    // Recent expenses
    const recentExpenses = [...expenses]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    return (
        <div className="page dashboard-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">📊 Dashboard</h1>
                        <p className="page-description">Ringkasan keuangan Anda</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <div className="stat-card card">
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
                            💸
                        </div>
                        <div className="stat-content">
                            <h3 className="stat-label">Total Pengeluaran</h3>
                            <p className="stat-value">{formatCurrency(totalExpenses)}</p>
                            <span className="stat-meta">{expenses.length} transaksi</span>
                        </div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                            💰
                        </div>
                        <div className="stat-content">
                            <h3 className="stat-label">Total Tabungan</h3>
                            <p className="stat-value">{formatCurrency(totalSaved)}</p>
                            <span className="stat-meta">{savings.length} target</span>
                        </div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #7c3aed, #6d28d9)' }}>
                            🎯
                        </div>
                        <div className="stat-content">
                            <h3 className="stat-label">Target Tabungan</h3>
                            <p className="stat-value">{formatCurrency(totalSavingsTarget)}</p>
                            <span className="stat-meta">{savingsProgress}% tercapai</span>
                        </div>
                    </div>
                </div>

                <div className="dashboard-grid">
                    {/* Category Breakdown */}
                    <div className="card">
                        <h2 className="card-title">Pengeluaran per Kategori</h2>
                        {categoryData.length === 0 ? (
                            <p className="text-muted text-center" style={{ padding: '2rem' }}>
                                Belum ada data pengeluaran
                            </p>
                        ) : (
                            <div className="category-list">
                                {categoryData.map(({ category, amount, percentage }) => (
                                    <div key={category} className="category-item">
                                        <div className="category-info">
                                            <span className="category-icon">{getCategoryEmoji(category)}</span>
                                            <div className="category-details">
                                                <span className="category-name">{category}</span>
                                                <span className="category-amount">{formatCurrency(amount)}</span>
                                            </div>
                                        </div>
                                        <div className="category-progress">
                                            <div className="mini-progress-bar">
                                                <div
                                                    className="mini-progress-fill"
                                                    style={{
                                                        width: `${percentage}%`,
                                                        background: getCategoryColor(category)
                                                    }}
                                                />
                                            </div>
                                            <span className="category-percentage">{percentage}%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Recent Expenses */}
                    <div className="card">
                        <h2 className="card-title">Pengeluaran Terakhir</h2>
                        {recentExpenses.length === 0 ? (
                            <p className="text-muted text-center" style={{ padding: '2rem' }}>
                                Belum ada pengeluaran
                            </p>
                        ) : (
                            <div className="recent-list">
                                {recentExpenses.map(expense => (
                                    <div key={expense._id} className="recent-item">
                                        <div className="recent-icon" style={{ background: `${getCategoryColor(expense.category)}20` }}>
                                            {getCategoryEmoji(expense.category)}
                                        </div>
                                        <div className="recent-info">
                                            <span className="recent-title">{expense.title}</span>
                                            <span className="recent-category">{expense.category}</span>
                                        </div>
                                        <span className="recent-amount">{formatCurrency(expense.amount)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
