const fs = require('fs');
const { dialog } = require('electron');

module.exports = function registerCommonHandlers(ipcMain, db) {
    // 1. Dashboard Metrics
    ipcMain.handle('get-dashboard-stats', (event) => {
        return new Promise((resolve, reject) => {
            const stats = {
                dailySales: 0,
                lowStockWarnings: 0,
                totalOrdersMonth: 0,
                recentTransactions: []
            };
            
            Promise.all([
                new Promise((res, rej) => {
                    db.get("SELECT SUM(total_amount) as total FROM sales WHERE date(timestamp) = date('now')", [], (err, row) => {
                        if (err) rej(err); else { stats.dailySales = row.total || 0; res(); }
                    });
                }),
                new Promise((res, rej) => {
                    db.get("SELECT COUNT(*) as count FROM drugs WHERE stock_quantity <= 50", [], (err, row) => {
                        if (err) rej(err); else { stats.lowStockWarnings = row.count || 0; res(); }
                    });
                }),
                new Promise((res, rej) => {
                    db.get("SELECT COUNT(*) as count FROM sales WHERE strftime('%Y-%m', timestamp) = strftime('%Y-%m', 'now')", [], (err, row) => {
                        if (err) rej(err); else { stats.totalOrdersMonth = row.count || 0; res(); }
                    });
                }),
                new Promise((res, rej) => {
                    db.all("SELECT id, total_amount, tax, timestamp, status, customer_name FROM sales ORDER BY id DESC LIMIT 5", [], (err, rows) => {
                        if (err) rej(err); else { stats.recentTransactions = rows || []; res(); }
                    });
                })
            ]).then(() => resolve(stats)).catch(reject);
        });
    });

    // 2. Reports Analytics
    ipcMain.handle('get-reports-data', (event, period) => {
        const dateFunc = period === 'daily' ? "date(timestamp)" : "strftime('%Y-%m', timestamp)";
        return new Promise((resolve, reject) => {
            const report = { sales: [], purchases: [], salesByCategory: [] };
            Promise.all([
                new Promise((res, rej) => {
                    db.all(`SELECT ${dateFunc} as label, SUM(total_amount) as value FROM sales GROUP BY label ORDER BY label ASC LIMIT 30`, [], (err, rows) => {
                        if (err) rej(err); else { report.sales = rows; res(); }
                    });
                }),
                new Promise((res, rej) => {
                    db.all(`SELECT ${dateFunc} as label, SUM(quantity * cost_per_unit) as value FROM purchases GROUP BY label ORDER BY label ASC LIMIT 30`, [], (err, rows) => {
                        if (err) rej(err); else { report.purchases = rows; res(); }
                    });
                }),
                new Promise((res, rej) => {
                    db.all(`SELECT d.category as label, SUM(si.quantity * si.price_at_sale) as value 
                            FROM sale_items si JOIN drugs d ON si.drug_id = d.id 
                            GROUP BY label`, [], (err, rows) => {
                        if (err) rej(err); else { report.salesByCategory = rows; res(); }
                    });
                })
            ]).then(() => resolve(report)).catch(reject);
        });
    });

    // 3. Vendor Management
    ipcMain.handle('get-vendors', (event) => {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM vendors ORDER BY name ASC", [], (err, rows) => {
                if (err) {
                    console.error('Error fetching vendors:', err);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    });

    ipcMain.handle('add-vendor', (event, vendor) => {
        return new Promise((resolve, reject) => {
            db.run(
                "INSERT INTO vendors (name, contact_person, phone, email) VALUES (?, ?, ?, ?)",
                [vendor.name, vendor.contact, vendor.phone, vendor.email],
                function(err) {
                    if (err) {
                        console.error('Error adding vendor:', err);
                        reject(err);
                    } else {
                        resolve({ success: true, id: this.lastID });
                    }
                }
            );
        });
    });

    ipcMain.handle('update-vendor', (event, vendor) => {
        return new Promise((resolve, reject) => {
            db.run(
                "UPDATE vendors SET name = ?, contact_person = ?, phone = ?, email = ? WHERE id = ?",
                [vendor.name, vendor.contact, vendor.phone, vendor.email, vendor.id],
                function(err) {
                    if (err) {
                        console.error('Error updating vendor:', err);
                        reject(err);
                    } else {
                        resolve({ success: true, changes: this.changes });
                    }
                }
            );
        });
    });

    // 4. Ledger (Purchases)
    ipcMain.handle('record-purchase', (event, payload) => {
        return new Promise((resolve, reject) => {
            db.run(
                "INSERT INTO purchases (drug_id, vendor_name, quantity, cost_per_unit) VALUES (?, ?, ?, ?)",
                [payload.drugId, payload.vendorName, payload.quantity, payload.costPrice],
                function(err) {
                    if (err) {
                        console.error('Error recording purchase:', err);
                        reject(err);
                    } else {
                        resolve({ success: true, id: this.lastID });
                    }
                }
            );
        });
    });

    // 5. Export Sales History to CSV
    ipcMain.handle('export-sales-csv', async (event) => {
        const { filePath } = await dialog.showSaveDialog({
            title: 'Export Sales History',
            defaultPath: 'meditrax_sales_export.csv',
            filters: [{ name: 'CSV Files', extensions: ['csv'] }]
        });

        if (!filePath) return { success: false, message: 'Export cancelled' };

        return new Promise((resolve, reject) => {
            db.all("SELECT id, total_amount, tax, timestamp, status, customer_name FROM sales ORDER BY id DESC", [], (err, rows) => {
                if (err) {
                    console.error('Export Error:', err);
                    return reject(err);
                }

                // Build CSV Header
                let csvContent = "Transaction ID,Date,Customer,Tax,Total,Status\n";
                
                // Build CSV Rows
                rows.forEach(row => {
                    const date = new Date(row.timestamp + 'Z').toLocaleString().replace(/,/g, '');
                    const customer = (row.customer_name || 'Anonymous').replace(/,/g, '');
                    csvContent += `${row.id},${date},${customer},${row.tax.toFixed(2)},${row.total_amount.toFixed(2)},${row.status}\n`;
                });

                fs.writeFile(filePath, csvContent, (fsErr) => {
                    if (fsErr) {
                        console.error('FS Error:', fsErr);
                        reject(fsErr);
                    } else {
                        resolve({ success: true, path: filePath });
                    }
                });
            });
        });
    });
};
