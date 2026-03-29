import { describe, it, expect } from 'vitest';
import { calculateSubtotal, calculateTax, calculateTotal, formatCurrency } from '../src/js/utils/math.js';

describe('Sales Engine - Mathematical Accuracy', () => {
    
    describe('calculateSubtotal', () => {
        it('should correctly sum multiple items', () => {
            const items = [
                { price: 10, qty: 2 }, // 20
                { price: 5.5, qty: 4 }  // 22
            ];
            expect(calculateSubtotal(items)).toBe(42);
        });

        it('should return 0 for an empty cart', () => {
            expect(calculateSubtotal([])).toBe(0);
        });

        it('should handle zero prices or quantities', () => {
            const items = [{ price: 0, qty: 10 }, { price: 10, qty: 0 }];
            expect(calculateSubtotal(items)).toBe(0);
        });
    });

    describe('calculateTax', () => {
        it('should calculate 8% tax correctly', () => {
            const subtotal = 100;
            const rate = 0.08;
            expect(calculateTax(subtotal, rate)).toBe(8);
        });

        it('should handle decimal subtotal precision', () => {
            const subtotal = 19.99;
            const rate = 0.08;
            // 19.99 * 0.08 = 1.5992
            expect(calculateTax(subtotal, rate)).toBeCloseTo(1.5992, 4);
        });
    });

    describe('calculateTotal', () => {
        it('should sum subtotal and tax', () => {
            expect(calculateTotal(100, 8)).toBe(108);
            expect(calculateTotal(19.99, 1.60)).toBe(21.59);
        });
    });

    describe('formatCurrency', () => {
        it('should format numbers with two decimal places', () => {
            expect(formatCurrency(10)).toBe('$10.00');
            expect(formatCurrency(10.5)).toBe('$10.50');
            expect(formatCurrency(19.999)).toBe('$20.00'); // Check rounding
        });

        it('should allow custom symbols', () => {
            expect(formatCurrency(10, '₹')).toBe('₹10.00');
        });
    });
});
