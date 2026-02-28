import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../UI/Modal';
import { formatDateInput, formatRupiahInput, parseRupiahInput } from '../../utils/helpers';
import './ExpenseForm.css';

const CATEGORIES = [
    'Food', 'Transport', 'Shopping', 'Entertainment',
    'Bills', 'Healthcare', 'Education', 'Other'
];

const ExpenseForm = ({ isOpen, onClose, expense = null }) => {
    const { addExpense, updateExpense } = useApp();
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        category: 'Food',
        date: formatDateInput(new Date()),
        notes: ''
    });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (expense) {
            setFormData({
                title: expense.title,
                amount: expense.amount,
                category: expense.category,
                date: formatDateInput(expense.date),
                notes: expense.notes || ''
            });
        } else {
            setFormData({
                title: '',
                amount: '',
                category: 'Food',
                date: formatDateInput(new Date()),
                notes: ''
            });
        }
        setErrors({});
    }, [expense, isOpen]);

    const validate = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Judul harus diisi';
        }

        if (!formData.amount || formData.amount <= 0) {
            newErrors.amount = 'Jumlah harus lebih dari 0';
        }

        if (!formData.date) {
            newErrors.date = 'Tanggal harus diisi';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) {
            return;
        }

        setSubmitting(true);
        try {
            const data = {
                ...formData,
                amount: parseFloat(formData.amount)
            };

            if (expense) {
                await updateExpense(expense._id, data);
            } else {
                await addExpense(data);
            }

            onClose();
        } catch (error) {
            console.error('Error saving expense:', error);
            alert('Gagal menyimpan data. Silakan coba lagi.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleCurrencyInput = (e) => {
        const { name, value } = e.target;
        // Only allow numbers and dots
        const cleaned = value.replace(/[^0-9]/g, '');
        setFormData(prev => ({
            ...prev,
            [name]: cleaned
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={expense ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}
        >
            <form onSubmit={handleSubmit} className="expense-form">
                <div className="form-group">
                    <label htmlFor="title">Judul Pengeluaran *</label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Contoh: Makan siang"
                        maxLength={100}
                    />
                    {errors.title && <span className="error-text">{errors.title}</span>}
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="amount">Jumlah *</label>
                        <input
                            type="text"
                            id="amount"
                            name="amount"
                            value={formatRupiahInput(formData.amount)}
                            onChange={handleCurrencyInput}
                            placeholder="Rp 50.000"
                            inputMode="numeric"
                        />
                        {errors.amount && <span className="error-text">{errors.amount}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="category">Kategori *</label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="date">Tanggal *</label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                    />
                    {errors.date && <span className="error-text">{errors.date}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="notes">Catatan</label>
                    <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Catatan tambahan (opsional)"
                        rows={3}
                        maxLength={500}
                    />
                </div>

                <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={onClose}>
                        Batal
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? 'Menyimpan...' : (expense ? 'Update' : 'Tambah')}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default ExpenseForm;
