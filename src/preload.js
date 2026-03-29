const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
    'api', {
        getDrugs: () => ipcRenderer.invoke('get-drugs'),
        searchDrugs: (query) => ipcRenderer.invoke('search-drugs', query),
        processSale: (cartObj) => ipcRenderer.invoke('process-sale', cartObj),
        getSales: () => ipcRenderer.invoke('get-sales'),
        getSaleDetails: (saleId) => ipcRenderer.invoke('get-sale-details', saleId),
        getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
        getVendors: () => ipcRenderer.invoke('get-vendors'),
        addVendor: (vendor) => ipcRenderer.invoke('add-vendor', vendor),
        updateVendor: (vendor) => ipcRenderer.invoke('update-vendor', vendor),
        addDrug: (drug) => ipcRenderer.invoke('add-drug', drug),
        deleteDrug: (id) => ipcRenderer.invoke('delete-drug', id),
        updateSaleFull: (payload) => ipcRenderer.invoke('update-sale-full', payload),
        getReportsData: (period) => ipcRenderer.invoke('get-reports-data', period),
        recordPurchase: (payload) => ipcRenderer.invoke('record-purchase', payload),
        updateDrugStock: (id, qty) => ipcRenderer.invoke('update-drug-stock', id, qty),
        exportSalesCsv: () => ipcRenderer.invoke('export-sales-csv'),
    }
);
