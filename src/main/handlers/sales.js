// src/main/handlers/sales.js

module.exports = function registerSalesHandlers(ipcMain, db) {
    // 1. Process Sale (Transaction)
    ipcMain.handle('process-sale', (event, cartPayload) => {
        return new Promise((resolve, reject) => {
            const { total, tax, items, customerName, customerAddress } = cartPayload;
            
            db.serialize(() => {
                db.run("BEGIN TRANSACTION");
                
                // 1. Insert Sales Record
                db.run(
                    "INSERT INTO sales (total_amount, tax, timestamp, status, customer_name, customer_address) VALUES (?, ?, datetime('now'), ?, ?, ?)",
                    [total, tax, 'COMPLETED', customerName, customerAddress],
                    function(err) {
                        if (err) {
                            db.run("ROLLBACK");
                            reject(err);
                            return;
                        }
                        
                        const saleId = this.lastID;
                        const stmtItems = db.prepare("INSERT INTO sale_items (sale_id, drug_id, quantity, price_at_sale) VALUES (?, ?, ?, ?)");
                        const stmtUpdateStock = db.prepare("UPDATE drugs SET stock_quantity = stock_quantity - ? WHERE id = ?");
                        
                        let completeTracker = 0;
                        
                        for (let i = 0; i < items.length; i++) {
                            const item = items[i];
                            // Insert Sale Item
                            stmtItems.run([saleId, item.id, item.qty, item.price], (err) => {
                                if (err) console.error("Item insert error:", err);
                            });
                            
                            // Update inventory stock
                            stmtUpdateStock.run([item.qty, item.id], (err) => {
                                if (err) console.error("Stock update error:", err);
                                completeTracker++;
                                
                                // Check if all items are processed
                                if (completeTracker === items.length) {
                                    stmtItems.finalize();
                                    stmtUpdateStock.finalize();
                                    db.run("COMMIT", (commitErr) => {
                                        if (commitErr) {
                                            console.error("Commit error:", commitErr);
                                            reject(commitErr);
                                        } else {
                                            resolve({ success: true, saleId: saleId });
                                        }
                                    });
                                }
                            });
                        }
                    }
                );
            });
        });
    });

    // 2. Fetch Sales History
    ipcMain.handle('get-sales', (event) => {
        return new Promise((resolve, reject) => {
            db.all("SELECT id, total_amount, tax, timestamp, status, customer_name FROM sales ORDER BY id DESC LIMIT 50", [], (err, rows) => {
                if (err) {
                    console.error('Error fetching sales history:', err);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    });

    // 3. Fetch Sale Details (Receipt)
    ipcMain.handle('get-sale-details', (event, saleId) => {
        return new Promise((resolve, reject) => {
            db.get("SELECT id, timestamp, total_amount, tax, status, customer_name, customer_address FROM sales WHERE id = ?", [saleId], (err, saleRecord) => {
                if (err) {
                    console.error('Error fetching parent sale:', err);
                    return reject(err);
                }
                if (!saleRecord) return resolve({ saleRecord: null, lineItems: [] });

                const query = `
                    SELECT si.quantity, si.price_at_sale, d.name, d.category 
                    FROM sale_items si JOIN drugs d ON si.drug_id = d.id
                    WHERE si.sale_id = ?
                `;
                db.all(query, [saleId], (itemsErr, rows) => {
                    if (itemsErr) {
                        console.error('Error fetching sale details items:', itemsErr);
                        reject(itemsErr);
                    } else {
                        resolve({
                            saleRecord: saleRecord,
                            lineItems: rows || []
                        });
                    }
                });
            });
        });
    });

    // 4. Update Transaction Metadata
    ipcMain.handle('update-sale-full', (event, payload) => {
        return new Promise((resolve, reject) => {
            db.run(
                "UPDATE sales SET customer_name = ?, customer_address = ?, total_amount = ?, tax = ? WHERE id = ?",
                [payload.customerName, payload.customerAddress, payload.total, payload.tax, payload.saleId],
                function(err) {
                    if (err) {
                        console.error('Error updating sale:', err);
                        reject(err);
                    } else {
                        resolve({ success: true, changes: this.changes });
                    }
                }
            );
        });
    });
};
