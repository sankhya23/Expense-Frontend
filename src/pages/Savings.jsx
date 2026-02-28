import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import SavingsCard from '../components/Savings/SavingsCard';
import SavingsForm from '../components/Savings/SavingsForm';
import './Expenses.css';
import './Savings.css';

const Savings = () => {
    const { savings } = useApp();
    const [showForm, setShowForm] = useState(false);
    const [editingSaving, setEditingSaving] = useState(null);

    const handleAdd = () => {
        setEditingSaving(null);
        setShowForm(true);
    };

    const handleEdit = (saving) => {
        setEditingSaving(saving);
        setShowForm(true);
    };

    const handleClose = () => {
        setShowForm(false);
        setEditingSaving(null);
    };

    const activeSavings = savings.filter(s => s.status === 'active');
    const completedSavings = savings.filter(s => s.status === 'completed');

    return (
        <div className="page savings-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">🎯 Target Tabungan</h1>
                        <p className="page-description">Atur dan capai target tabungan Anda</p>
                    </div>
                    <button className="btn btn-primary btn-lg" onClick={handleAdd}>
                        ➕ Tambah Target
                    </button>
                </div>

                {savings.length === 0 ? (
                    <div className="empty-state-large card">
                        <span className="empty-icon">🎯</span>
                        <h3>Belum ada target tabungan</h3>
                        <p>Mulai buat target tabungan untuk mencapai tujuan finansial Anda</p>
                        <button className="btn btn-primary" onClick={handleAdd}>
                            Buat Target Pertama
                        </button>
                    </div>
                ) : (
                    <>
                        {activeSavings.length > 0 && (
                            <div className="savings-section">
                                <h2 className="section-title">Target Aktif ({activeSavings.length})</h2>
                                <div className="savings-grid">
                                    {activeSavings.map(saving => (
                                        <SavingsCard
                                            key={saving._id}
                                            saving={saving}
                                            onEdit={handleEdit}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {completedSavings.length > 0 && (
                            <div className="savings-section">
                                <h2 className="section-title">Target Selesai ({completedSavings.length})</h2>
                                <div className="savings-grid">
                                    {completedSavings.map(saving => (
                                        <SavingsCard
                                            key={saving._id}
                                            saving={saving}
                                            onEdit={handleEdit}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}

                <SavingsForm
                    isOpen={showForm}
                    onClose={handleClose}
                    saving={editingSaving}
                />
            </div>
        </div>
    );
};

export default Savings;
