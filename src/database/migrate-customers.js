const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'meditrax.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database for migration', err.message);
        process.exit(1);
    }
});

const defaultNames = ["John Doe", "Jane Smith", "Mary Johnson", "Chris Lee", "Alex Garcia", "Sam Wilson"];
const defaultAddresses = ["123 Main St", "456 Oak Ave", "789 Pine Rd", "321 Maple Dr", "654 Cedar Ln"];

function getRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

db.serialize(() => {
    console.log("Adding customer_name to sales table...");
    db.run("ALTER TABLE sales ADD COLUMN customer_name TEXT", (err) => {
        if (err && !err.message.includes('duplicate column name')) console.error(err.message);
    });

    console.log("Adding customer_address to sales table...");
    db.run("ALTER TABLE sales ADD COLUMN customer_address TEXT", (err) => {
        if (err && !err.message.includes('duplicate column name')) console.error(err.message);
    });

    console.log("Backfilling existing sales with random names/addresses...");
    db.all("SELECT id FROM sales WHERE customer_name IS NULL OR customer_name = ''", (err, rows) => {
        if (err) {
            console.error(err);
            return;
        }

        if (rows.length === 0) {
            console.log("All rows already have customer configurations. Migration complete.");
            db.close();
            return;
        }

        const stmt = db.prepare("UPDATE sales SET customer_name = ?, customer_address = ? WHERE id = ?");
        let processed = 0;

        rows.forEach(row => {
            stmt.run([getRandom(defaultNames), getRandom(defaultAddresses), row.id], (upErr) => {
                if (upErr) console.error(upErr);
                processed++;
                if (processed === rows.length) {
                    stmt.finalize();
                    console.log("Migration complete: successfully added Customer data to legacy operations.");
                    db.close();
                }
            });
        });
    });
});
