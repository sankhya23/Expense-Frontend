// Format currency to IDR
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

// Format number untuk input field dengan separator ribuan
// Example: 1000000 → "1.000.000"
export const formatRupiahInput = (value) => {
    if (!value && value !== 0) return '';
    const numValue = typeof value === 'string' ? parseInt(value.replace(/\./g, ''), 10) : value;
    if (isNaN(numValue)) return '';
    return numValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// Parse Rupiah input string kembali ke number
// Example: "1.000.000" → 1000000
export const parseRupiahInput = (value) => {
    if (!value) return 0;
    const cleaned = value.toString().replace(/\./g, '');
    const parsed = parseInt(cleaned, 10);
    return isNaN(parsed) ? 0 : parsed;
};

// Format date
export const formatDate = (date) => {
    return new Date(date).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

// Format date for input field
export const formatDateInput = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Calculate days remaining
export const getDaysRemaining = (deadline) => {
    const today = new Date();
    const end = new Date(deadline);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// Get category color
export const getCategoryColor = (category) => {
    const colors = {
        'Food': '#f59e0b',
        'Transport': '#3b82f6',
        'Shopping': '#ec4899',
        'Entertainment': '#8b5cf6',
        'Bills': '#ef4444',
        'Healthcare': '#10b981',
        'Education': '#6366f1',
        'Other': '#64748b'
    };
    return colors[category] || colors['Other'];
};

// Get category emoji
export const getCategoryEmoji = (category) => {
    const emojis = {
        'Food': '🍔',
        'Transport': '🚗',
        'Shopping': '🛍️',
        'Entertainment': '🎬',
        'Bills': '💡',
        'Healthcare': '⚕️',
        'Education': '📚',
        'Other': '📦'
    };
    return emojis[category] || emojis['Other'];
};
