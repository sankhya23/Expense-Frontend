import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../UI/Modal';
import { formatDateInput, formatRupiahInput, parseRupiahInput } from '../../utils/helpers';
import '../Expenses/ExpenseForm.css';

const SavingsForm = ({ isOpen, onClose, saving = null }) => {
    const { addSaving, updateSaving } = useApp();
    const [formData, setFormData] = useState({
        name: '',
        targetAmount: '',
        currentAmount: '',
        deadline: '',
        description: ''
    });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (saving) {
            setFormData({
                name: saving.name,
                targetAmount: saving.targetAmount,
                currentAmount: saving.currentAmount,
                deadline: formatDateInput(saving.deadline),
                description: saving.description || ''
            });
        } else {
            setFormData({
                name: '',
                targetAmount: '',
                currentAmount: '0',
                deadline: '',
                description: ''
            });
        }
        setErrors({});
    }, [saving, isOpen]);

    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Nama target harus diisi';
        }

        if (!formData.targetAmount || formData.targetAmount <= 0) {
            newErrors.targetAmount = 'Target harus lebih dari 0';
        }

        if (formData.currentAmount < 0) {
            newErrors.currentAmount = 'Jumlah tidak boleh negatif';
        }

        if (!formData.deadline) {
            newErrors.deadline = 'Deadline harus diisi';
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
                targetAmount: parseFloat(formData.targetAmount),
                currentAmount: parseFloat(formData.currentAmount || 0)
            };

            if (saving) {
                await updateSaving(saving._id, data);
            } else {
                await addSaving(data);
            }

            onClose();
        } catch (error) {
            console.error('Error saving target:', error);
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
            title={saving ? 'Edit Target Tabungan' : 'Tambah Target Tabungan'}
        >
            <form onSubmit={handleSubmit} className="expense-form">
                <div className="form-group">
                    <label htmlFor="name">Nama Target *</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Contoh: Laptop Baru"
                        maxLength={100}
                    />
                    {errors.name && <span className="error-text">{errors.name}</span>}
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="targetAmount">Target Jumlah *</label>
                        <input
                            type="text"
                            id="targetAmount"
                            name="targetAmount"
                            value={formatRupiahInput(formData.targetAmount)}
                            onChange={handleCurrencyInput}
                            placeholder="Rp 15.000.000"
                            inputMode="numeric"
                        />
                        {errors.targetAmount && <span className="error-text">{errors.targetAmount}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="currentAmount">Jumlah Saat Ini</label>
                        <input
                            type="text"
                            id="currentAmount"
                            name="currentAmount"
                            value={formatRupiahInput(formData.currentAmount)}
                            onChange={handleCurrencyInput}
                            placeholder="Rp 0"
                            inputMode="numeric"
                        />
                        {errors.currentAmount && <span className="error-text">{errors.currentAmount}</span>}
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="deadline">Deadline *</label>
                    <input
                        type="date"
                        id="deadline"
                        name="deadline"
                        value={formData.deadline}
                        onChange={handleChange}
                    />
                    {errors.deadline && <span className="error-text">{errors.deadline}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="description">Deskripsi</label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Deskripsi target tabungan (opsional)"
                        rows={3}
                        maxLength={500}
                    />
                </div>

                <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={onClose}>
                        Batal
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? 'Menyimpan...' : (saving ? 'Update' : 'Tambah')}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default SavingsForm;
