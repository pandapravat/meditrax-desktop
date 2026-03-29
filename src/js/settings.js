export function initSettingsView(app) {
    const nameInput = document.getElementById('settings-user-name');
    const btnSave = document.getElementById('btn-save-settings');
    const sidebarName = document.getElementById('sidebar-user-name');

    // Load current name from localStorage (database is overkill for just one string, but we can move to DB later)
    const savedName = localStorage.getItem('meditrax_username') || 'Admin User';
    if (nameInput) nameInput.value = savedName;

    if (btnSave) {
        btnSave.addEventListener('click', () => {
            const newName = nameInput.value.trim() || 'Admin User';
            localStorage.setItem('meditrax_username', newName);
            
            if (sidebarName) {
                sidebarName.textContent = newName;
            }
            
            app.showToast('Settings saved!');
        });
    }
}

// Helper to load settings on app start
export function loadGlobalSettings() {
    const savedName = localStorage.getItem('meditrax_username') || 'Admin User';
    const sidebarName = document.getElementById('sidebar-user-name');
    if (sidebarName) {
        sidebarName.textContent = savedName;
    }
}
