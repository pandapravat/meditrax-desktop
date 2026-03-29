import { CONFIG } from './config.js';
import { calculateSubtotal, calculateTax, calculateTotal, formatCurrency } from './utils/math.js';

export function initSalesEngine(app) {
    const searchInput = document.getElementById('pos-search-input');
    const resultsContainer = document.getElementById('pos-results-container');
    const btnProcess = document.getElementById('btn-process-payment');
    const tabPos = document.getElementById('tab-pos');
    const tabHistory = document.getElementById('tab-history');
    const viewPos = document.getElementById('sales-pos-view');
    const viewHistory = document.getElementById('sales-history-view');
    const viewDetail = document.getElementById('sale-detail-view');
    const btnBackHistory = document.getElementById('btn-back-history');

    const viewEdit = document.getElementById('sale-edit-form-view');

    if (!tabPos || !tabHistory) return;
    
    // Tab routing logic
    tabPos.onclick = () => {
        if (viewPos) viewPos.style.display = 'flex';
        if (viewHistory) viewHistory.style.display = 'none';
        if (viewDetail) viewDetail.style.display = 'none';
        if (viewEdit) viewEdit.style.display = 'none';
        tabPos.classList.add('active');
        tabHistory.classList.remove('active');
    };
    
    tabHistory.onclick = () => {
        if (viewPos) viewPos.style.display = 'none';
        if (viewHistory) viewHistory.style.display = 'flex';
        if (viewDetail) viewDetail.style.display = 'none';
        if (viewEdit) viewEdit.style.display = 'none';
        tabHistory.classList.add('active');
        tabPos.classList.remove('active');
        loadSalesHistory(app);
    };

    // History Filters
    const filterName = document.getElementById('history-filter-name');
    const filterDate = document.getElementById('history-filter-date');
    const btnClearFilters = document.getElementById('btn-clear-history-filters');

    if (filterName) {
        filterName.oninput = () => applyHistoryFilters(app);
    }
    if (filterDate) {
        filterDate.onchange = () => applyHistoryFilters(app);
    }
    if (btnClearFilters) {
        btnClearFilters.onclick = () => {
            filterName.value = '';
            filterDate.value = '';
            applyHistoryFilters(app);
        };
    }
    
    if (btnBackHistory) {
        btnBackHistory.onclick = () => {
             if (viewDetail) viewDetail.style.display = 'none';
             if (viewHistory) viewHistory.style.display = 'flex';
             if (viewEdit) viewEdit.style.display = 'none';
        };
    }

    // New Edit Form Buttons
    const btnSaveEdit = document.getElementById('btn-save-sale-edit');
    const btnCancelEdit = document.getElementById('btn-cancel-sale-edit');

    if (btnSaveEdit) {
        btnSaveEdit.onclick = () => handleEditSaleSave(app);
    }

    if (btnCancelEdit) {
        btnCancelEdit.onclick = () => cancelSaleEdit();
    }
    
    // Payment Processing Logic
    if (btnProcess) {
        btnProcess.onclick = () => processPayment(app);
    }
    
    // Render initial cart if anything exists in memory
    renderCart(app);

    // Safe debounce to avoid spamming SQLite
    let debounceTimer;
    
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            const query = e.target.value;
            
            if (query.trim().length === 0) {
                resultsContainer.innerHTML = '<p style="color: var(--text-secondary); text-align: center; grid-column: 1 / -1; margin-top: 40px;">Search active database above to begin transaction.</p>';
                return;
            }

            debounceTimer = setTimeout(async () => {
                if (!window.api || !window.api.searchDrugs) return;
                
                try {
                    const results = await window.api.searchDrugs(query);
                    if (results.length === 0) {
                        resultsContainer.innerHTML = '<p style="color: var(--text-secondary); text-align: center; grid-column: 1 / -1; margin-top: 40px;">No drugs found matching criteria.</p>';
                        return;
                    }
                    
                    // Render Drug Cards
                    resultsContainer.innerHTML = results.map(drug => `
                        <div class="dashboard-card" 
                            data-action="add-to-cart" 
                            data-id="${drug.id}" 
                            data-name="${drug.name.replace(/'/g, "\\'")}" 
                            data-price="${drug.price}"
                            style="padding: 16px; display: flex; flex-direction: column; cursor: pointer;">
                            <span class="badge badge-success" style="align-self: flex-start; margin-bottom: 8px;">In Stock: ${drug.stock_quantity}</span>
                            <h4 style="font-size: 15px; margin-bottom: 4px; color: var(--text-primary);">${drug.name}</h4>
                            <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 16px;">${drug.category}</p>
                            <span style="font-size: 18px; font-weight: 700; color: var(--primary-color); margin-top: auto;">$${drug.price.toFixed(2)}</span>
                        </div>
                    `).join('');
                } catch (err) {
                    console.error('Search failed:', err);
                }
            }, 250); // 250ms debounce
        });
    }
}

export async function processPayment(app) {
    if (app.cart.length === 0) {
        alert('Cannot process payment: Cart is empty.');
        return;
    }

    const nameInput = document.getElementById('pos-customer-name');
    const addressInput = document.getElementById('pos-customer-address');
    
    if (!nameInput || !nameInput.value || !addressInput || !addressInput.value) {
        alert('Please provide a Customer Name and Address to record this sale.');
        return;
    }
    
    const subtotal = calculateSubtotal(app.cart);
    const taxRate = CONFIG.TAX_RATE;
    const taxVal = calculateTax(subtotal, taxRate);
    const total = calculateTotal(subtotal, taxVal);
    
    const payload = {
        total: total,
        tax: taxVal,
        items: app.cart,
        customerName: nameInput.value,
        customerAddress: addressInput.value
    };
    
    try {
        if (window.api && window.api.processSale) {
            const response = await window.api.processSale(payload);
            if (response.success) {
                app.showToast(`Payment of $${total.toFixed(2)} processed! Transaction #${response.saleId}`);
                app.cart = []; // Empty cart
                renderCart(app);
                const names = ["John Doe", "Jane Smith", "Mary Johnson", "Chris Lee", "Alex Garcia", "Sam Wilson", "Robert Taylor", "Emma Brown"];
                const addresses = ["123 Main St", "456 Oak Ave", "789 Pine Rd", "321 Maple Dr", "654 Cedar Ln", "555 Sunset Blvd"];
                nameInput.value = names[Math.floor(Math.random() * names.length)];
                addressInput.value = addresses[Math.floor(Math.random() * addresses.length)];
            }
        } else {
            // Not running in Electron, mock success
            alert(`MOCK Payment of $${total.toFixed(2)} successfully processed! (Running in standard browser)`);
            app.cart = [];
            renderCart(app);
        }
    } catch (error) {
        console.error('Sale Processing Error:', error);
        app.showToast('Failed to process sale.', 'error');
    }
}

export async function loadSalesHistory(app) {
    if (!window.api || !window.api.getSales) return;
    
    try {
        app.allSales = await window.api.getSales();
        applyHistoryFilters(app);
    } catch (err) {
        console.error('History Error', err);
        const tbody = document.getElementById('sales-history-body');
        if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--danger-color);">Failed to fetch history</td></tr>';
    }
}

export function applyHistoryFilters(app) {
    const tbody = document.getElementById('sales-history-body');
    if (!tbody || !app.allSales) return;

    const nameFilter = document.getElementById('history-filter-name')?.value.toLowerCase() || '';
    const dateFilter = document.getElementById('history-filter-date')?.value || '';

    const filtered = app.allSales.filter(sale => {
        const matchesName = sale.customer_name?.toLowerCase().includes(nameFilter);
        
        let matchesDate = true;
        if (dateFilter) {
            // sale.timestamp is stored as UTC. Convert to local YYYY-MM-DD for comparison.
            const localDateStr = new Date(sale.timestamp + 'Z').toLocaleDateString('en-CA');
            matchesDate = (localDateStr === dateFilter);
        }
        
        return matchesName && matchesDate;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No transactions found matching filters.</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(sale => {
        const dateString = new Date(sale.timestamp + 'Z').toLocaleString();
        return `
            <tr style="cursor: pointer;" 
                data-action="view-sale-details" 
                data-id="${sale.id}" 
                data-date="${dateString}"
                class="table-row-hover">
                <td><strong>#TXN-${sale.id.toString().padStart(4, '0')}</strong></td>
                <td style="color: var(--text-secondary);">${dateString}</td>
                <td>${sale.customer_name || 'Anonymous'}</td>
                <td>$${sale.tax.toFixed(2)}</td>
                <td style="font-weight: 600;">$${sale.total_amount.toFixed(2)}</td>
                <td><span class="badge badge-success">${sale.status}</span></td>
            </tr>
        `;
    }).join('');
}

export async function viewSaleDetails(app, saleId, dateString) {
    const historyView = document.getElementById('sales-history-view');
    const detailView = document.getElementById('sale-detail-view');
    const detailTitle = document.getElementById('detail-title');
    
    if (historyView) historyView.style.display = 'none';
    if (detailView) detailView.style.display = 'flex';
    if (detailTitle) detailTitle.textContent = `Transaction #TXN-${saleId.toString().padStart(4, '0')} Details`;
    
    const tbody = document.getElementById('sale-detail-body');
    if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading details...</td></tr>';
    
    if (!window.api || !window.api.getSaleDetails) return;
    
    try {
        const data = await window.api.getSaleDetails(saleId);
        const record = data.saleRecord;
        const items = data.lineItems;
        
        // Map Metadata Block
        if (record) {
            const customerName = document.getElementById('receipt-customer-name');
            const customerAddress = document.getElementById('receipt-customer-address');
            const taxEl = document.getElementById('receipt-tax');
            const totalEl = document.getElementById('receipt-total');
            const btnEdit = document.getElementById('btn-edit-sale-metadata');
            
            if (customerName) customerName.textContent = record.customer_name || 'Anonymous';
            if (customerAddress) customerAddress.textContent = record.customer_address || 'No Address Provided';
            if (taxEl) taxEl.textContent = `Tax: $${(record.tax || 0).toFixed(2)}`;
            if (totalEl) totalEl.textContent = `Total: $${(record.total_amount || 0).toFixed(2)}`;

            if (btnEdit) {
                btnEdit.setAttribute('data-action', 'edit-sale-metadata');
                btnEdit.setAttribute('data-id', saleId);
            }
        }
        
        if (!items || items.length === 0) {
            if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No items found for this transaction.</td></tr>';
            return;
        }
        
        if (tbody) {
            tbody.innerHTML = items.map(item => `
                <tr>
                    <td style="font-weight: 500;">${item.name}</td>
                    <td><span class="badge badge-warning">${item.category}</span></td>
                    <td>${item.quantity}</td>
                    <td>$${item.price_at_sale.toFixed(2)}</td>
                    <td style="font-weight: 600;">$${(item.quantity * item.price_at_sale).toFixed(2)}</td>
                </tr>
            `).join('');
        }
        
    } catch (error) {
        console.error('Failed to load transaction details:', error);
        if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--danger-color);">Error fetching data.</td></tr>';
    }
}

export function addToCart(app, id, name, price) {
    const existing = app.cart.find(item => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        app.cart.push({ id, name, price, qty: 1 });
    }
    renderCart(app);
}

export function renderCart(app) {
    const cartContainer = document.getElementById('pos-cart-container');
    const posSubtotal = document.getElementById('pos-subtotal');
    const posTotal = document.getElementById('pos-total');
    
    if (!cartContainer) return; 
    
    if (app.cart.length === 0) {
        cartContainer.innerHTML = '<p style="color: var(--text-secondary); text-align: center; font-size: 14px;">Cart is empty</p>';
        if (posSubtotal) posSubtotal.textContent = '$0.00';
        if (posTotal) posTotal.textContent = '$0.00';
        return;
    }
    
    const subtotal = calculateSubtotal(app.cart);
    cartContainer.innerHTML = app.cart.map(item => {
        return `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding: 12px 0;">
                <div>
                    <div style="font-size: 14px; font-weight: 500;">${item.name}</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">Qty: ${item.qty}</div>
                </div>
                <div style="font-weight: 600;">${formatCurrency(item.price * item.qty)}</div>
            </div>
        `;
    }).join('');
    
    const taxVal = calculateTax(subtotal, CONFIG.TAX_RATE);
    const total = calculateTotal(subtotal, taxVal);
    
    if (posSubtotal) posSubtotal.textContent = formatCurrency(subtotal);
    const posTaxEl = document.getElementById('pos-tax');
    if (posTaxEl) posTaxEl.textContent = formatCurrency(taxVal);
    
    if (posTotal) posTotal.textContent = formatCurrency(total);
}
export async function editSaleFull(app, saleId) {
    const detailView = document.getElementById('sale-detail-view');
    const editView = document.getElementById('sale-edit-form-view');
    
    if (!detailView || !editView) return;

    // Get current values from the detail view
    const currentName = document.getElementById('receipt-customer-name')?.textContent || 'Anonymous';
    const currentAddressInView = document.getElementById('receipt-customer-address')?.textContent || '';
    const currentAddress = currentAddressInView === 'No Address Provided' ? '' : currentAddressInView;
    const currentTaxStr = document.getElementById('receipt-tax')?.textContent.replace('Tax: $', '') || '0.00';
    const currentTotalStr = document.getElementById('receipt-total')?.textContent.replace('Total: $', '') || '0.00';

    // Populate Form
    document.getElementById('edit-sale-id').value = saleId;
    document.getElementById('edit-sale-id-badge').textContent = `TXN #${saleId.toString().padStart(4, '0')}`;
    document.getElementById('edit-sale-customer-name').value = currentName;
    document.getElementById('edit-sale-customer-address').value = currentAddress;
    document.getElementById('edit-sale-tax').value = currentTaxStr;
    document.getElementById('edit-sale-total').value = currentTotalStr;

    // Switch View
    detailView.style.display = 'none';
    editView.style.display = 'flex';
    
    console.log(`Switched to Edit Form for Sale #${saleId}`);
}

async function handleEditSaleSave(app) {
    const saleId = document.getElementById('edit-sale-id').value;
    const name = document.getElementById('edit-sale-customer-name').value.trim();
    const address = document.getElementById('edit-sale-customer-address').value.trim();
    
    // Tax and Total are now pulled from hidden inputs (preserving original values)
    const tax = document.getElementById('edit-sale-tax').value;
    const total = document.getElementById('edit-sale-total').value;


    if (!window.api || !window.api.updateSaleFull) {
        app.showToast("System update required. Please restart.", "error");
        return;
    }

    try {
        const res = await window.api.updateSaleFull({
            saleId: parseInt(saleId),
            customerName: name || 'Anonymous',
            customerAddress: address || 'No Address Provided',
            tax: parseFloat(tax) || 0,
            total: parseFloat(total) || 0
        });

        if (!res || !res.success) {
            app.showToast('Failed to save changes.', 'error');
            return;
        }

        // Success Path - Immediate Action
        document.getElementById('sale-edit-form-view').style.display = 'none';
        
        // Explicitly show the history view to avoid blank screen
        const historyView = document.getElementById('sales-history-view');
        if (historyView) historyView.style.display = 'flex';

        app.showToast('Transaction updated successfully!');
        
        // Background refresh
        try {
            await loadSalesHistory(app);
        } catch (refreshErr) {
            console.warn('Post-save refresh error', refreshErr);
        }

    } catch (err) {
        console.error('Save Edit Error:', err);
        app.showToast('Critical system error during save.', 'error');
    }
}

function cancelSaleEdit() {
    const detailView = document.getElementById('sale-detail-view');
    const editView = document.getElementById('sale-edit-form-view');
    if (detailView && editView) {
        editView.style.display = 'none';
        detailView.style.display = 'flex';
    }
}


