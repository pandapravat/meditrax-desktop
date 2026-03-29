/**
 * Meditrax App - Main Orchestrator
 * This file serves as the entry point and router for the application.
 * Logic is modularized into the ./js directory.
 */

import { views, viewTitles } from './js/templates.js';
import { loadDashboardData } from './js/dashboard.js';
import { initInventoryView, loadInventoryData, deleteInventoryItem, restockItem } from './js/inventory.js';
import { 
    initSalesEngine, 
    loadSalesHistory, 
    viewSaleDetails as salesViewDetails, 
    addToCart, 
    renderCart, 
    editSaleFull as salesEditSale
} from './js/sales.js';
import { initVendorsView, loadVendorsData, editVendor } from './js/parties.js';
import { initReportsView } from './js/reports.js';
import { initSettingsView, loadGlobalSettings } from './js/settings.js';

class AppRouter {
    constructor() {
        this.appContainer = document.getElementById('view-container');
        this.pageTitle = document.getElementById('page-title');
        this.navLinks = document.querySelectorAll('.nav-item');
        
        // Application State
        this.cart = [];
        this.allSales = [];
        
        this.init();
    }

    init() {
        // Handle Sidebar Navigation
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const route = link.dataset.route;
                if (route) {
                    window.location.hash = route;
                }
            });
        });

        // Listen for route changes
        window.addEventListener('hashchange', () => this.handleRoute());

        // Global + New Sale Button
        const quickSaleBtn = document.getElementById('quick-sale-btn');
        if (quickSaleBtn) {
            quickSaleBtn.addEventListener('click', () => {
                window.location.hash = '#sales';
            });
        }

        // Initial Route
        if (!window.location.hash) {
            window.location.hash = '#dashboard';
        } else {
            this.handleRoute();
        }

        this.setupTheme();
        this.setupGlobalDelegation();
        loadGlobalSettings();
    }

    async handleRoute() {
        const hash = window.location.hash.slice(1);
        const route = views[hash] ? hash : 'dashboard';
        
        window.scrollTo(0, 0);
        this.renderView(route);
        this.updateNav(route);
        
        // Delegate module initialization based on route
        if (route === 'inventory') {
            await initInventoryView(this);
            await loadInventoryData(this);
        } else if (route === 'sales') {
            initSalesEngine(this);
        } else if (route === 'dashboard') {
            await loadDashboardData(this);
        } else if (route === 'parties') {
            initVendorsView(this);
            await loadVendorsData(this);
        } else if (route === 'reports') {
            await initReportsView(this);
        } else if (route === 'settings') {
            initSettingsView(this);
        } else if (route === 'about') {
            // No initialization needed for static About view
        }
    }

    renderView(route) {
        if (this.appContainer) {
            this.appContainer.innerHTML = views[route];
        }
        if (this.pageTitle) {
            this.pageTitle.textContent = viewTitles[route];
        }
    }

    updateNav(activeRoute) {
        this.navLinks.forEach(link => {
            if (link.dataset.route === activeRoute) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    // Proxy methods for global/HTML event handlers
    async deleteInventoryItem(id, name) {
        return deleteInventoryItem(this, id, name);
    }

    async viewSaleDetails(saleId, dateString) {
        // If we are not on the sales route, switch to it first
        if (window.location.hash !== '#sales') {
            window.location.hash = '#sales';
            // Wait slightly for the view to render
            setTimeout(() => salesViewDetails(this, saleId, dateString), 100);
            return;
        }
        return salesViewDetails(this, saleId, dateString);
    }

    addToCart(id, name, price) {
        return addToCart(this, id, name, price);
    }

    renderCart() {
        return renderCart(this);
    }

    editVendor(id, name, contact, phone, email) {
        return editVendor(this, id, name, contact, phone, email);
    }

    async editSaleFull(saleId) {
        return salesEditSale(this, saleId);
    }

    async restockItem(id, name, vendor) {
        return restockItem(this, id, name, vendor);
    }

    setupTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        if (!themeToggle) return;
        
        const currentTheme = localStorage.getItem('theme') || null;
        if (currentTheme) {
            document.documentElement.setAttribute('data-theme', currentTheme);
            themeToggle.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
        }

        themeToggle.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            let newTheme = theme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        });
    }

    setupGlobalDelegation() {
        if (!this.appContainer) return;

        this.appContainer.addEventListener('click', async (e) => {
            const target = e.target.closest('[data-action]');
            if (!target) return;

            const action = target.dataset.action;
            const ds = target.dataset;

            // Mapping action names to module functions
            try {
                switch (action) {
                    case 'add-to-cart':
                        this.addToCart(ds.id, ds.name, parseFloat(ds.price));
                        break;
                    case 'view-sale-details':
                        this.viewSaleDetails(ds.id, ds.date);
                        break;
                    case 'delete-inventory':
                        await this.deleteInventoryItem(ds.id, ds.name);
                        break;
                    case 'restock-inventory':
                        await this.restockItem(ds.id, ds.name, ds.vendor, ds.category, parseFloat(ds.price));
                        break;
                    case 'edit-vendor':
                        this.editVendor(ds.id, ds.name, ds.contact, ds.phone, ds.email);
                        break;
                    case 'edit-sale-metadata':
                        await this.editSaleFull(ds.id);
                        break;
                    case 'nav-history':
                        window.location.hash = '#sales';
                        // Give it a moment to render the sales view before clicking history tab
                        setTimeout(() => {
                            const tab = document.getElementById('tab-history');
                            if (tab) tab.click();
                        }, 100);
                        break;
                    case 'export-sales-csv':
                        this.toggleLoading(true);
                        const result = await window.api.exportSalesCsv();
                        this.toggleLoading(false);
                        if (result.success) {
                            this.showToast(`Exported to ${result.path}`, 'success');
                        } else if (result.message !== 'Export cancelled') {
                            this.showToast('Export failed', 'error');
                        }
                        break;
                }
            } catch (err) {
                console.error(`Delegation Error [${action}]:`, err);
            }
        });
    }

    toggleLoading(show) {
        const loader = document.getElementById('global-loader');
        if (loader) {
            loader.style.display = show ? 'flex' : 'none';
        }
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = '✨';
        if (type === 'error') icon = '❌';
        if (type === 'warning') icon = '⚠️';

        toast.innerHTML = `
            <div class="toast-icon">${icon}</div>
            <div class="toast-message">${message}</div>
        `;

        container.appendChild(toast);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            toast.classList.add('removing');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AppRouter();
});
