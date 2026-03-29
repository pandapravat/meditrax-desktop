import { CONFIG } from './config.js';

export async function initInventoryView(app) {
    const queryInput = document.getElementById('inventory-search-input');
    const btnShowAdd = document.getElementById('btn-show-add-drug');
    const btnCancelAdd = document.getElementById('btn-cancel-add-drug');
    const btnSubmit = document.getElementById('btn-submit-drug');
    const listView = document.getElementById('inventory-list-view');
    const addView = document.getElementById('inventory-add-view');
    const vendorSelect = document.getElementById('add-drug-vendor');

    if (queryInput) {
        let debounceTimer;
        queryInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                loadInventoryData(app, e.target.value.trim());
            }, 300);
        });
    }

    if (btnShowAdd) {
        btnShowAdd.onclick = async () => {
            app.isRestockMode = false;
            app.currentEditId = null;
            
            // UI Reset to "Add" Mode
            const title = addView.querySelector('.table-title');
            if (title) title.textContent = 'Register New Product';
            if (btnSubmit) btnSubmit.textContent = 'Record Product into Inventory';
            
            listView.style.display = 'none';
            addView.style.display = 'flex';
            
            // ... (Populate Vendors remains same)
            if (vendorSelect && window.api && window.api.getVendors) {
                try {
                    const vendors = await window.api.getVendors();
                    vendorSelect.innerHTML = '<option value="">Select Vendor...</option>';
                    vendors.forEach(v => {
                        const opt = document.createElement('option');
                        opt.value = v.name;
                        opt.textContent = v.name;
                        vendorSelect.appendChild(opt);
                    });
                } catch (e) { console.error('Error fetching vendors for dropdown', e); }
            }
        };
    }

    if (btnCancelAdd) {
        btnCancelAdd.addEventListener('click', () => {
            addView.style.display = 'none';
            listView.style.display = 'flex';
        });
    }

    if (btnSubmit) {
        btnSubmit.onclick = async () => {
            const nameIn = document.getElementById('add-drug-name');
            const catIn = document.getElementById('add-drug-category');
            const priceIn = document.getElementById('add-drug-price');
            const stockIn = document.getElementById('add-drug-stock');
            const vendorIn = document.getElementById('add-drug-vendor');

            if (!nameIn.value || !priceIn.value || !stockIn.value) {
                app.showToast('Fill all required fields', 'warning');
                return;
            }

            const qty = parseInt(stockIn.value);
            const price = parseFloat(priceIn.value);

            try {
                if (app.isRestockMode) {
                    // RESTOCK MODE: Record Purchase and Update Stock
                    if (!window.api || !window.api.recordPurchase || !window.api.updateDrugStock) {
                        app.showToast('Inventory API missing. Please restart.', 'error');
                        return;
                    }
                    
                    // Simple restock assumes unit price as cost or asks once
                    const costStr = prompt(`Confirm unit cost from "${vendorIn.value}"?`, price.toFixed(2));
                    if (costStr === null) return;
                    const cost = parseFloat(costStr) || price;

                    await window.api.recordPurchase({
                        drugId: app.currentEditId,
                        vendorName: vendorIn.value || 'None',
                        quantity: qty,
                        costPrice: cost
                    });
                    
                    await window.api.updateDrugStock(app.currentEditId, qty);
                    app.showToast(`Restocked ${qty} units of "${nameIn.value}"`);
                } else {
                    // ADD MODE: Standard registration
                    const payload = {
                        name: nameIn.value.trim(),
                        category: catIn.value.trim() || 'Uncategorized',
                        price: price,
                        stock: qty,
                        vendor: vendorIn.value || 'None'
                    };
                    const res = await window.api.addDrug(payload);
                    if (res && res.success) {
                        app.showToast(`Drug "${nameIn.value}" registered!`);
                    }
                }

                // Cleanup and Back to List
                nameIn.value = '';
                catIn.value = '';
                priceIn.value = '';
                stockIn.value = '';
                addView.style.display = 'none';
                listView.style.display = 'flex';
                await loadInventoryData(app);

            } catch (e) {
                console.error('Inventory Error:', e);
                app.showToast('Action failed. Check logs.', 'error');
            }
        };
    }
}

export async function loadInventoryData(app, searchQuery = '') {
    const tbody = document.getElementById('inventory-table-body');
    if (!tbody) return;

    if (!window.api || !window.api.getDrugs) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--danger-color);">Error: SQLite API not loaded. Are you running this via Electron?</td></tr>';
        return;
    }

    try {
        let drugs;
        if (searchQuery) {
            drugs = await window.api.searchDrugs(searchQuery);
        } else {
            drugs = await window.api.getDrugs();
        }

        if (drugs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No drugs match the given search.</td></tr>';
            return;
        }
        
        // Build the table rows with the real data
        tbody.innerHTML = drugs.map(drug => `
            <tr>
                <td>#${drug.id}</td>
                <td style="font-weight: 500;">${drug.name}</td>
                <td><span class="badge badge-warning">${drug.category}</span></td>
                <td>$${drug.price.toFixed(2)}</td>
                <td>
                    <span class="badge ${drug.stock_quantity < CONFIG.LOW_STOCK_THRESHOLD ? 'badge-danger' : 'badge-success'}">
                        ${drug.stock_quantity} units
                    </span>
                </td>
                <td style="color: var(--text-secondary);">${drug.vendor}</td>
                <td style="text-align: center;">
                        <button 
                            data-action="restock-inventory" 
                            data-id="${drug.id}" 
                            data-name="${drug.name.replace(/'/g, "\\'")}" 
                            data-vendor="${drug.vendor.replace(/'/g, "\\'")}" 
                            data-category="${drug.category.replace(/'/g, "\\'")}" 
                            data-price="${drug.price}"
                            class="btn btn-outline" style="padding: 4px 8px; font-size: 11px; color: var(--success-color); border-color: rgba(16, 185, 129, 0.2);">Restock</button>
                        <button 
                            data-action="delete-inventory" 
                            data-id="${drug.id}" 
                            data-name="${drug.name.replace(/'/g, "\\'")}" 
                            class="btn btn-outline" style="padding: 4px 8px; font-size: 11px; color: var(--danger-color); border-color: rgba(239, 68, 68, 0.2);">Delete</button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Failed to load drugs from db:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--danger-color);">Error fetching data from SQLite.</td></tr>';
    }
}

export async function deleteInventoryItem(app, id, name) {
    if (!confirm(`Are you absolutely sure you want to remove "${name}" from the inventory?\n\nThis action cannot be undone.`)) {
        return;
    }

    try {
        const res = await window.api.deleteDrug(id);
        if (res && res.success) {
            app.showToast(`Item "${name}" removed.`);
            await loadInventoryData(app);
        }
    } catch (e) {
        console.error('Delete Error', e);
        app.showToast('Deletion failed.', 'error');
    }
}

export async function restockItem(app, drugId, name, vendor, category, price) {
    const listView = document.getElementById('inventory-list-view');
    const addView = document.getElementById('inventory-add-view');
    const title = addView.querySelector('.table-title');
    const btnSubmit = document.getElementById('btn-submit-drug');

    app.isRestockMode = true;
    app.currentEditId = drugId;

    if (title) title.textContent = `Restock Product: ${name}`;
    if (btnSubmit) btnSubmit.textContent = `Update & Restock Product`;

    // Prepopulate Form
    document.getElementById('add-drug-name').value = name;
    document.getElementById('add-drug-category').value = category || '';
    document.getElementById('add-drug-price').value = price || 0;
    document.getElementById('add-drug-stock').value = CONFIG.DEFAULT_RESTOCK_AMOUNT; // Default units to add
    
    // Vendor selection
    const vendorSelect = document.getElementById('add-drug-vendor');
    if (vendorSelect) {
        vendorSelect.value = vendor || '';
    }

    if (listView) listView.style.display = 'none';
    if (addView) addView.style.display = 'flex';
}

