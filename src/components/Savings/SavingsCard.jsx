import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, getDaysRemaining, formatRupiahInput, parseRupiahInput } from '../../utils/helpers';
import Modal from '../UI/Modal';
import './SavingsCard.css';

const SavingsCard = ({ saving, onEdit }) => {
    const { deleteSaving, addMoneyToSaving } = useApp();
    const [showAddMoney, setShowAddMoney] = useState(false);
    const [amount, setAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleDelete = async () => {
        if (window.confirm(`Hapus target "${saving.name}"?`)) {
            try {
                await deleteSaving(saving._id);
            } catch (error) {
                alert('Gagal menghapus data');
            }
        }
    };

    const handleAddMoney = async (e) => {
        e.preventDefault();

        const numAmount = parseRupiahInput(amount);
        if (!numAmount || numAmount <= 0) {
            alert('Masukkan jumlah yang valid');
            return;
        }

        setSubmitting(true);
        try {
            await addMoneyToSaving(saving._id, numAmount);
            setAmount('');
            setShowAddMoney(false);
        } catch (error) {
            alert('Gagal menambah uang');
        } finally {
            setSubmitting(false);
        }
    };

    const daysRemaining = getDaysRemaining(saving.deadline);
    const progress = saving.progress || 0;
    const remaining = saving.targetAmount - saving.currentAmount;

    let statusClass = 'active';
    let statusText = 'Aktif';
    if (saving.status === 'completed') {
        statusClass = 'completed';
        statusText = 'Selesai';
    } else if (daysRemaining < 0) {
        statusClass = 'overdue';
        statusText = 'Terlambat';
    }

    return (
        <>
            <div className={`savings-card card ${statusClass}`}>
                <div className="savings-header">
                    <div className="savings-info">
                        <h3 className="savings-name">{saving.name}</h3>
                        {saving.description && (
                            <p className="savings-description">{saving.description}</p>
                        )}
                    </div>
                    <span className={`savings-status badge badge-${statusClass}`}>
                        {statusText}
                    </span>
                </div>

                <div className="savings-progress">
                    <div className="progress-info">
                        <span className="progress-percentage">{progress}%</span>
                        <span className="progress-text">
                            {formatCurrency(saving.currentAmount)} / {formatCurrency(saving.targetAmount)}
                        </span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                <div className="savings-details">
                    <div className="detail-item">
                        <span className="detail-label">Sisa</span>
                        <span className="detail-value">{formatCurrency(remaining)}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Deadline</span>
                        <span className="detail-value">
                            {formatDate(saving.deadline)}
                            {daysRemaining >= 0 && (
                                <span className="days-remaining"> ({daysRemaining} hari)</span>
                            )}
                        </span>
                    </div>
                </div>

                <div className="savings-actions">
                    <button
                        className="btn btn-success btn-sm"
                        onClick={() => setShowAddMoney(true)}
                        disabled={saving.status === 'completed'}
                    >
                        💰 Tambah Uang
                    </button>
                    <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onEdit(saving)}
                    >
                        ✏️ Edit
                    </button>
                    <button
                        className="btn btn-danger btn-sm"
                        onClick={handleDelete}
                    >
                        🗑️ Hapus
                    </button>
                </div>
            </div>

            <Modal
                isOpen={showAddMoney}
                onClose={() => setShowAddMoney(false)}
                title={`Tambah Uang ke ${saving.name}`}
            >
                <form onSubmit={handleAddMoney} className="add-money-form">
                    <div className="form-group">
                        <label htmlFor="amount">Jumlah</label>
                        <input
                            type="text"
                            id="amount"
                            value={formatRupiahInput(amount)}
                            onChange={(e) => {
                                const cleaned = e.target.value.replace(/[^0-9]/g, '');
                                setAmount(cleaned);
                            }}
                            placeholder="Rp 100.000"
                            inputMode="numeric"
                            autoFocus
                        />
                    </div>
                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => setShowAddMoney(false)}
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            className="btn btn-success"
                            disabled={submitting}
                        >
                            {submitting ? 'Menyimpan...' : 'Tambah'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
};

export default SavingsCard;
