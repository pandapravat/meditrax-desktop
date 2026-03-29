/**
 * Meditrax Global Configuration
 * Centralizing magic numbers for easier maintenance.
 */
export const CONFIG = {
    APP_NAME: 'Meditrax POS',
    VERSION: '1.2.0-stable',
    
    // Financials
    TAX_RATE: 0.08, // 8% Default
    CURRENCY_SYMBOL: '$',
    CURRENCY_CODE: 'USD',
    
    // Inventory
    LOW_STOCK_THRESHOLD: 50,
    DEFAULT_RESTOCK_AMOUNT: 50,
    
    // UI/UX
    TOAST_DURATION: 3000,
    MAX_HISTORY_ROWS: 50,
    
    // Reports
    REPORT_MONTHS_LIMIT: 30,
    
    // Analytics
    COLORS: {
        PRIMARY: '#6366f1',
        SECONDARY: '#64748b',
        SUCCESS: '#10b981',
        DANGER: '#ef4444',
        WARNING: '#f59e0b',
        INFO: '#3b82f6'
    }
};
