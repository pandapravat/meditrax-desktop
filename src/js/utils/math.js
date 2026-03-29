/**
 * Meditrax Math Utilities
 * Pure functions for financial calculations to enable automated testing.
 */

/**
 * Calculates the subtotal for a list of cart items.
 * @param {Array} items - Array of { price, qty } objects.
 * @returns {number} The sum of (price * qty).
 */
export function calculateSubtotal(items) {
    if (!items || !Array.isArray(items)) return 0;
    return items.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

/**
 * Calculates the tax amount for a given subtotal.
 * @param {number} subtotal 
 * @param {number} taxRate - e.g., 0.08 for 8%.
 * @returns {number} The tax amount.
 */
export function calculateTax(subtotal, taxRate) {
    if (typeof subtotal !== 'number' || typeof taxRate !== 'number') return 0;
    return subtotal * taxRate;
}

/**
 * Calculates the grand total.
 * @param {number} subtotal 
 * @param {number} tax 
 * @returns {number} The final sum.
 */
export function calculateTotal(subtotal, tax) {
    return (subtotal || 0) + (tax || 0);
}

/**
 * Formats a number as a currency string.
 * @param {number} value 
 * @param {string} symbol - e.g., '$'.
 * @returns {string} e.g., '$10.00'.
 */
export function formatCurrency(value, symbol = '$') {
    return symbol + (value || 0).toFixed(2);
}
