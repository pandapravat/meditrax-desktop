// src/main/handlers/inventory.js

module.exports = function registerInventoryHandlers(ipcMain, db) {
    // 1. Fetch All Drugs
    ipcMain.handle('get-drugs', (event) => {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM drugs ORDER BY name ASC", [], (err, rows) => {
                if (err) {
                    console.error('Error fetching drugs:', err);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    });

    // 2. Search Drugs
    ipcMain.handle('search-drugs', (event, query) => {
        return new Promise((resolve, reject) => {
            if (!query || query.trim() === '') {
                resolve([]);
                return;
            }
            
            const safeQuery = `%${query}%`;
            db.all("SELECT * FROM drugs WHERE name LIKE ? OR category LIKE ? ORDER BY name ASC LIMIT 20", [safeQuery, safeQuery], (err, rows) => {
                if (err) {
                    console.error('Error searching drugs:', err);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    });

    // 3. Add New Drug
    ipcMain.handle('add-drug', (event, drug) => {
        return new Promise((resolve, reject) => {
            db.run(
                "INSERT INTO drugs (name, category, price, stock_quantity, vendor) VALUES (?, ?, ?, ?, ?)",
                [drug.name, drug.category, drug.price, drug.stock, drug.vendor],
                function(err) {
                    if (err) {
                        console.error('Error adding drug to SQLite:', err);
                        reject(err);
                    } else {
                        resolve({ success: true, id: this.lastID });
                    }
                }
            );
        });
    });

    // 4. Delete Drug
    ipcMain.handle('delete-drug', (event, drugId) => {
        return new Promise((resolve, reject) => {
            db.run("DELETE FROM drugs WHERE id = ?", [drugId], function(err) {
                if (err) {
                    console.error('Error deleting drug from SQLite:', err);
                    reject(err);
                } else {
                    resolve({ success: true, changes: this.changes });
                }
            });
        });
    });

    // 5. Update Inventory Stock
    ipcMain.handle('update-drug-stock', (event, drugId, quantity) => {
        return new Promise((resolve, reject) => {
            db.run("UPDATE drugs SET stock_quantity = stock_quantity + ? WHERE id = ?", [quantity, drugId], function(err) {
                if (err) {
                    console.error('Error updating stock in SQLite:', err);
                    reject(err);
                } else {
                    resolve({ success: true, changes: this.changes });
                }
            });
        });
    });
};
