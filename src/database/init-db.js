const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'meditrax.db');
console.log('Connecting to SQLite Database at:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
        process.exit(1);
    }
});

db.serialize(() => {
    
    // Drop existing tables for a clean slate
    db.run("DROP TABLE IF EXISTS sale_items");
    db.run("DROP TABLE IF EXISTS sales");
    db.run("DROP TABLE IF EXISTS drugs");
    db.run("DROP TABLE IF EXISTS vendors");

    // 1. Create Vendors (Parties) Table
    console.log('Creating "vendors" table...');
    db.run(`
        CREATE TABLE vendors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            contact_person TEXT,
            phone TEXT,
            email TEXT,
            payment_terms TEXT
        )
    `);

    // 2. Create Drugs Table
    console.log('Creating "drugs" table...');
    db.run(`
        CREATE TABLE drugs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            stock_quantity INTEGER NOT NULL,
            vendor TEXT,
            last_restocked TEXT
        )
    `);

    // 3. Create Sales Table (Ledger)
    console.log('Creating "sales" table...');
    db.run(`
        CREATE TABLE sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            total_amount REAL NOT NULL,
            tax REAL NOT NULL,
            timestamp TEXT NOT NULL,
            status TEXT NOT NULL,
            customer_name TEXT,
            customer_address TEXT
        )
    `);

    // 4. Create Sale Items Table (Connecting drugs to a sale)
    console.log('Creating "sale_items" table...');
    db.run(`
        CREATE TABLE sale_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sale_id INTEGER NOT NULL,
            drug_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            price_at_sale REAL NOT NULL,
            FOREIGN KEY(sale_id) REFERENCES sales(id),
            FOREIGN KEY(drug_id) REFERENCES drugs(id)
        )
    `);

    // 5. Seed Vendors
    console.log('Seeding Vendors...');
    const insertVendor = db.prepare(`
        INSERT INTO vendors (name, contact_person, phone, email, payment_terms) 
        VALUES (?, ?, ?, ?, ?)
    `);

    const genericVendors = [
        ['PharmaCorp', 'Dr. Sarah Jenkins', '555-0102', 'sales@pharmacorp.com', 'Net 30'],
        ['HealthMeds Inc', 'James T.', '555-0199', 'orders@healthmeds.com', 'Net 15'],
        ['GenericPharm', 'Rachel M.', '555-0283', 'b2b@genericpharm.net', 'Due on Receipt'],
        ['BreathyLife', 'Chris O.', '555-0992', 'invoices@breathylife.org', 'Net 60']
    ];

    genericVendors.forEach((v) => insertVendor.run(v));
    insertVendor.finalize();

    // 6. Seed Drugs
    console.log('Seeding Drugs...');
    const insertDrug = db.prepare(`
        INSERT INTO drugs (name, category, price, stock_quantity, vendor, last_restocked) 
        VALUES (?, ?, ?, ?, ?, datetime('now'))
    `);

    const genericDrugs = [
        ['Amoxicillin 500mg', 'Antibiotic', 12.50, 150, 'PharmaCorp'],
        ['Ibuprofen 400mg', 'NSAID', 8.00, 300, 'HealthMeds Inc'],
        ['Lisinopril 10mg', 'ACE Inhibitor', 15.00, 85, 'GenericPharm'],
        ['Metformin 500mg', 'Antidiabetic', 10.25, 200, 'PharmaCorp'],
        ['Omeprazole 20mg', 'PPI', 18.00, 120, 'HealthMeds Inc'],
        ['Simvastatin 20mg', 'Statin', 14.75, 90, 'GenericPharm'],
        ['Amlodipine 5mg', 'Calcium Blocker', 11.50, 110, 'PharmaCorp'],
        ['Levothyroxine 50mcg', 'Thyroid Hormone', 9.00, 250, 'HealthMeds Inc'],
        ['Azithromycin 250mg', 'Antibiotic', 16.00, 60, 'PharmaCorp'],
        ['Albuterol 90mcg Inhaler', 'Bronchodilator', 25.00, 45, 'BreathyLife']
    ];

    let itemsToProcess = genericDrugs.length;
    genericDrugs.forEach((drug) => {
        insertDrug.run(drug, (err) => {
            if (err) console.error(err.message);
            itemsToProcess--;
            if (itemsToProcess === 0) {
                insertDrug.finalize();
                console.log('Database Initialization successfully completed (with Sales & Sale Items Tables)!');
                db.close();
            }
        });
    });
});
