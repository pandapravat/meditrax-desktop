export function initVendorsView(app) {
    const btnShowAdd = document.getElementById('btn-show-add-vendor');
    const btnCancelAdd = document.getElementById('btn-cancel-add-vendor');
    const btnSubmit = document.getElementById('btn-submit-vendor');
    const listView = document.getElementById('vendor-list-view');
    const addView = document.getElementById('vendor-add-view');
    
    if (btnShowAdd && listView && addView) {
        btnShowAdd.addEventListener('click', () => {
            app.editingVendorId = undefined;
            const title = addView.querySelector('.table-title');
            const btnSubmit = document.getElementById('btn-submit-vendor');
            if (title) title.textContent = 'Register New Party';
            if (btnSubmit) btnSubmit.textContent = 'Register Party';
            
            // Clear inputs
            document.getElementById('add-vendor-name').value = '';
            document.getElementById('add-vendor-contact').value = '';
            document.getElementById('add-vendor-phone').value = '';
            document.getElementById('add-vendor-email').value = '';

            listView.style.display = 'none';
            addView.style.display = 'flex';
        });
    }
    
    if (btnCancelAdd && listView && addView) {
        btnCancelAdd.addEventListener('click', () => {
            addView.style.display = 'none';
            listView.style.display = 'flex';
        });
    }
    
    if (btnSubmit) {
        btnSubmit.addEventListener('click', async () => {
            const nameInput = document.getElementById('add-vendor-name');
            const contactInput = document.getElementById('add-vendor-contact');
            const phoneInput = document.getElementById('add-vendor-phone');
            const emailInput = document.getElementById('add-vendor-email');
            
            if (!nameInput || !nameInput.value.trim()) {
                app.showToast('Business Name is required.', 'warning');
                return;
            }
            
            const payload = {
                name: nameInput.value.trim(),
                contact: contactInput ? contactInput.value.trim() : '',
                phone: phoneInput ? phoneInput.value.trim() : '',
                email: emailInput ? emailInput.value.trim() : ''
            };

            const isEdit = app.editingVendorId !== undefined;
            if (isEdit) payload.id = app.editingVendorId;
            
            if (!window.api || (isEdit ? !window.api.updateVendor : !window.api.addVendor)) {
                app.showToast("API Error: Method not found.", "error");
                return;
            }
            
            try {
                const res = isEdit 
                    ? await window.api.updateVendor(payload)
                    : await window.api.addVendor(payload);

                if (res && res.success) {
                    app.showToast(isEdit ? `Updated "${nameInput.value}"` : `Registered "${nameInput.value}"`);
                    nameInput.value = '';
                    contactInput.value = '';
                    phoneInput.value = '';
                    emailInput.value = '';
                    app.editingVendorId = undefined; // Reset
                    
                    if (addView) addView.style.display = 'none';
                    if (listView) listView.style.display = 'flex';
                    
                    await loadVendorsData(app);
                }
            } catch (err) {
                console.error('Vendor Save Error:', err);
                app.showToast('Failed to save party.', 'error');
            }
        });
    }
}

export function editVendor(app, id, name, contact, phone, email) {
    const listView = document.getElementById('vendor-list-view');
    const addView = document.getElementById('vendor-add-view');
    const title = addView.querySelector('.table-title');
    const btnSubmit = document.getElementById('btn-submit-vendor');

    if (!listView || !addView) return;

    app.editingVendorId = id;
    if (title) title.textContent = 'Edit Party Details';
    if (btnSubmit) btnSubmit.textContent = 'Update Party Information';

    document.getElementById('add-vendor-name').value = name;
    document.getElementById('add-vendor-contact').value = contact === '—' ? '' : contact;
    document.getElementById('add-vendor-phone').value = phone === '—' ? '' : phone;
    document.getElementById('add-vendor-email').value = email === '—' ? '' : email;

    listView.style.display = 'none';
    addView.style.display = 'flex';
}

export async function loadVendorsData(app) {
    const tbody = document.getElementById('vendor-table-body');
    if (!tbody) return;
    if (!window.api || !window.api.getVendors) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--danger-color);">Error: SQLite API not mounted.</td></tr>';
        return;
    }
    
    try {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading data from database...</td></tr>';
        const vendors = await window.api.getVendors();
        
        if (vendors.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No vendors completely loaded.</td></tr>';
            return;
        }
        
        tbody.innerHTML = vendors.map(v => `
            <tr class="table-row-hover">
                <td><strong>#VND-${v.id.toString().padStart(3, '0')}</strong></td>
                <td style="font-weight: 500;">${v.name}</td>
                <td>${v.contact_person || '—'}</td>
                <td>${v.phone || '—'}</td>
                <td style="color: var(--text-secondary);">${v.email || '—'}</td>
                <td style="text-align: center;">
                    <button 
                        data-action="edit-vendor" 
                        data-id="${v.id}" 
                        data-name="${v.name.replace(/'/g, "\\'")}" 
                        data-contact="${(v.contact_person || '—').replace(/'/g, "\\'")}" 
                        data-phone="${(v.phone || '—').replace(/'/g, "\\'")}" 
                        data-email="${(v.email || '—').replace(/'/g, "\\'")}"
                        class="btn btn-outline" style="padding: 4px 8px; font-size: 11px; color: var(--primary-color); border-color: rgba(59, 130, 246, 0.2);">Edit</button>
                </td>
            </tr>
        `).join('');
        
    } catch (err) {
        console.error('Failed to load vendors:', err);
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--danger-color);">Error fetching vendors.</td></tr>';
    }
}
