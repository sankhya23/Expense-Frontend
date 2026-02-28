import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
    const location = useLocation();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const isActive = (path) => {
        return location.pathname === path ? 'active' : '';
    };

    const handleLogout = () => {
        if (window.confirm('Yakin ingin logout?')) {
            logout();
            navigate('/login');
        }
    };

    return (
        <header className="header glass">
            <div className="container">
                <div className="header-content">
                    <div className="logo">
                        <span className="logo-icon">💰</span>
                        <h1 className="logo-text">Expense Tracker</h1>
                    </div>

                    <nav className="nav">
                        <Link to="/" className={`nav-link ${isActive('/')}`}>
                            <span className="nav-icon">📊</span>
                            Dashboard
                        </Link>
                        <Link to="/expenses" className={`nav-link ${isActive('/expenses')}`}>
                            <span className="nav-icon">💸</span>
                            Pengeluaran
                        </Link>
                        <Link to="/savings" className={`nav-link ${isActive('/savings')}`}>
                            <span className="nav-icon">🎯</span>
                            Target Tabungan
                        </Link>
                    </nav>

                    <div className="header-user">
                        <span className="user-info">👤 {user?.username || 'Admin'}</span>
                        <button onClick={handleLogout} className="btn btn-outline btn-sm">
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
