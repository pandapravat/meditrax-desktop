import { CONFIG } from './config.js';

export const views = {
    dashboard: `
        <div class="view-content">
            <div class="grid-cards">
                <div class="dashboard-card" id="dash-sales-card" style="cursor: pointer;">
                    <div class="card-header">
                        <span class="card-title">Total Daily Sales</span>
                        <div class="card-icon">💰</div>
                    </div>
                    <div class="card-value" id="dash-total-sales">$0.00</div>
                    <div class="card-trend trend-up" style="color: var(--text-secondary);">Live Today (Click to View History)</div>
                </div>
                <div class="dashboard-card" id="dash-stock-card" style="cursor: pointer;">
                    <div class="card-header">
                        <span class="card-title">Low Stock Warnings</span>
                        <div class="card-icon">🏥</div>
                    </div>
                    <div class="card-value" id="dash-inventory-health" style="color: var(--danger-color);">0</div>
                    <div class="card-trend trend-down" style="color: var(--text-secondary);">Items under ${CONFIG.LOW_STOCK_THRESHOLD} units (Click to View)</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-header">
                        <span class="card-title">Total Orders</span>
                        <div class="card-icon">📦</div>
                    </div>
                    <div class="card-value" id="dash-total-orders">0</div>
                    <div class="card-trend trend-up" style="color: var(--text-secondary);">This month</div>
                </div>
            </div>

            <div class="table-container spacer-top">
                <div class="table-header">
                    <h3 class="table-title">Recent Transactions</h3>
                    <button class="btn btn-outline" style="padding: 6px 12px; font-size: 13px;" data-action="nav-history">View All (History)</button>
                </div>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Txn ID</th>
                                <th>Date</th>
                                <th>Customer Name</th>
                                <th>Tax</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody id="dash-recent-txn-body">
                            <tr><td colspan="6" style="text-align: center;">Loading data from database...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
    sales: `
        <div class="view-content" style="display: flex; flex-direction: column; height: 100%;">
            <!-- Sub Navigation -->
            <div class="tab-group">
                <button class="tab-btn active" id="tab-pos">🛒 Point of Sale</button>
                <button class="tab-btn" id="tab-history">📜 Sales History</button>
            </div>
            
            <!-- POS Engine View -->
            <div id="sales-pos-view" style="display: flex; gap: 12px; flex: 1; height: calc(100vh - 180px);">
                <!-- POS Catalog Area -->
                <div style="flex: 2; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--border-radius-lg); display: flex; flex-direction: column; overflow: hidden;">
                    <div style="padding: 20px; border-bottom: 1px solid var(--border-color);">
                        <input type="text" id="pos-search-input" placeholder="Type drug name or category to search database..." style="width: 100%; padding: 12px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); outline: none; font-size: 16px;">
                    </div>
                    <div id="pos-results-container" style="padding: 16px; flex: 1; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; align-content: flex-start;">
                        <p style="color: var(--text-secondary); text-align: center; grid-column: 1 / -1; margin-top: 40px;">Search active database above to begin transaction.</p>
                    </div>
                </div>
                
                <!-- POS Cart Area -->
                <div style="flex: 1; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--border-radius-lg); display: flex; flex-direction: column;">
                    <div style="padding: 20px; border-bottom: 1px solid var(--border-color); background: var(--bg-surface-hover);">
                        <h3 style="font-size: 16px; font-weight: 600;">Current Cart</h3>
                    </div>
                    <div id="pos-cart-container" style="flex: 1; padding: 16px; border-bottom: 1px solid var(--border-color); overflow-y: auto;">
                        <p style="color: var(--text-secondary); text-align: center; font-size: 14px;">Cart is empty</p>
                    </div>
                    
                    <div style="padding: 12px 16px; border-bottom: 1px solid var(--border-color); background: var(--bg-main);">
                        <div style="margin-bottom: 12px;">
                            <label style="display: block; font-size: 12px; font-weight: 500; color: var(--text-secondary); margin-bottom: 4px;">Customer Name</label>
                            <input type="text" id="pos-customer-name" placeholder="John Doe" style="width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 12px; font-weight: 500; color: var(--text-secondary); margin-bottom: 4px;">Customer Address</label>
                            <input type="text" id="pos-customer-address" placeholder="123 Main St" style="width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                        </div>
                    </div>

                    <div style="padding: 16px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                            <span style="color: var(--text-secondary);">Subtotal</span>
                            <span style="font-weight: 500;" id="pos-subtotal">$0.00</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                            <span style="color: var(--text-secondary);">Tax (${CONFIG.TAX_RATE * 100}%)</span>
                            <span style="font-weight: 500;" id="pos-tax">$0.00</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 24px; font-size: 20px; font-weight: 700;">
                            <span>Total</span>
                            <span style="color: var(--primary-color);" id="pos-total">$0.00</span>
                        </div>
                        <button id="btn-process-payment" class="btn btn-primary" style="width: 100%; padding: 16px; font-size: 16px;">Process Payment</button>
                    </div>
                </div>
            </div>

            <!-- Sales History View -->
            <div id="sales-history-view" style="display: none; flex: 1; flex-direction: column;">
                <div class="table-container" style="flex: 1; margin-top: 0; display: flex; flex-direction: column;">
                    <div class="table-header" style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
                        <h3 class="table-title">Recent Transactions (Ledger)</h3>
                        <div style="display: flex; gap: 12px; flex: 1; min-width: 400px; justify-content: flex-end;">
                            <input type="text" id="history-filter-name" placeholder="Search by Customer..." style="width: 100%; max-width: 250px; padding: 6px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); outline: none;">
                            <input type="date" id="history-filter-date" style="padding: 6px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); outline: none;">
                            <button class="btn btn-outline" style="padding: 6px 12px; font-size: 13px;" id="btn-clear-history-filters">Clear</button>
                            <button class="btn btn-outline" style="padding: 6px 12px; font-size: 13px;" data-action="export-sales-csv">Export CSV</button>
                        </div>
                    </div>
                    <div class="table-wrapper" style="flex: 1; overflow-y: auto;">
                        <table>
                            <thead>
                                <tr>
                                    <th>Sale ID</th>
                                    <th>Timestamp</th>
                                    <th>Customer Name</th>
                                    <th>Tax</th>
                                    <th>Total Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody id="sales-history-body">
                                <tr><td colspan="6" style="text-align: center;">Loading history...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Sale Details View (Receipt) -->
            <div id="sale-detail-view" style="display: none; flex: 1; flex-direction: column;">
                <div class="table-container" style="flex: 1; margin-top: 0; display: flex; flex-direction: column;">
                    <div class="table-header">
                        <div style="display: flex; gap: 16px; align-items: center; width: 100%; justify-content: space-between;">
                            <div style="display: flex; gap: 16px; align-items: center;">
                                <button id="btn-back-history" class="btn btn-outline" style="padding: 6px 12px; font-size: 13px;">← Back</button>
                                <h3 class="table-title" id="detail-title">Transaction Details</h3>
                            </div>
                            <button id="btn-edit-sale-metadata" class="btn btn-outline" style="padding: 6px 12px; font-size: 13px; color: var(--primary-color); border-color: rgba(59, 130, 246, 0.2);">Edit Customer Info</button>
                        </div>
                    </div>
                    
                    <div id="receipt-metadata" style="padding: 16px 24px; background: var(--bg-surface-hover); border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between;">
                        <div>
                            <div style="color: var(--text-secondary); font-size: 13px;">Customer Information</div>
                            <div style="font-weight: 500; font-size: 15px; margin-bottom: 2px; margin-top: 4px;" id="receipt-customer-name">Loading...</div>
                            <div style="color: var(--text-secondary); font-size: 13px;" id="receipt-customer-address">...</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 4px;">Financials</div>
                            <div style="color: var(--text-secondary); font-size: 13px;" id="receipt-tax">Tax: $0.00</div>
                            <div style="font-weight: 600; font-size: 18px; color: var(--primary-color); margin-top: 4px;" id="receipt-total">Total: $0.00</div>
                        </div>
                    </div>

                    <div class="table-wrapper" style="flex: 1; overflow-y: auto;">
                        <table>
                            <thead>
                                <tr>
                                    <th>Drug Name</th>
                                    <th>Category</th>
                                    <th>Quantity</th>
                                    <th>Price at Sale</th>
                                    <th>Line Total</th>
                                </tr>
                            </thead>
                            <tbody id="sale-detail-body">
                                <tr><td colspan="5" style="text-align: center;">Loading details...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Sale Edit Form View -->
            <div id="sale-edit-form-view" style="display: none; flex: 1; flex-direction: column; padding: 24px; max-width: 800px; margin: 0 auto;">
                <div class="table-container" style="padding: 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); border-radius: 12px; background: var(--bg-surface);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                        <h3 class="table-title">Edit Transaction Details</h3>
                        <span id="edit-sale-id-badge" class="badge" style="padding: 6px 12px; font-size: 13px;"></span>
                    </div>
                    
                    <input type="hidden" id="edit-sale-id">
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 20px;">
                        <div>
                            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 8px;">Customer Name</label>
                            <input type="text" id="edit-sale-customer-name" placeholder="Anonymous" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary);">
                        </div>
                        <div style="display: flex; flex-direction: column; justify-content: flex-end;">
                            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 8px; color: var(--text-secondary);">Transaction Financials (Locked)</label>
                            <div style="padding: 12px; background: var(--bg-surface-hover); border-radius: 8px; border: 1px dashed var(--border-color); font-size: 13px; color: var(--text-secondary);">
                                Tax & Total are immutable for completed sales.
                            </div>
                            <!-- Hidden inputs to preserve logic if needed -->
                            <input type="hidden" id="edit-sale-tax">
                            <input type="hidden" id="edit-sale-total">
                        </div>
                    </div>

                    <div style="margin-bottom: 32px;">
                        <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 8px;">Customer Address</label>
                        <textarea id="edit-sale-customer-address" placeholder="No Address Provided" style="width: 100%; height: 80px; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); resize: none;"></textarea>
                    </div>

                    <div style="display: flex; gap: 16px;">
                        <button id="btn-save-sale-edit" class="btn btn-primary" style="flex: 1; padding: 14px; font-weight: 600;">Update Transaction</button>
                        <button id="btn-cancel-sale-edit" class="btn btn-outline" style="flex: 1; padding: 14px; font-weight: 600;">Cancel</button>
                    </div>
                </div>
            </div>

    `,
    inventory: `
        <div class="view-content" style="display: flex; flex-direction: column; height: 100%;">
            <div id="inventory-list-view" style="flex: 1; display: flex; flex-direction: column;">
                <div class="table-container" style="flex: 1; display: flex; flex-direction: column;">
                    <div class="table-header" style="display: flex; flex-wrap: wrap; gap: 16px;">
                        <h3 class="table-title">Drug Inventory (Live from database)</h3>
                        <div style="display: flex; gap: 12px; flex: 1; min-width: 250px; justify-content: flex-end;">
                            <input type="text" id="inventory-search-input" placeholder="Search by name or category..." style="width: 100%; max-width: 350px; padding: 6px 14px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); outline: none;">
                            <button id="btn-show-add-drug" class="btn btn-primary" style="padding: 6px 18px; font-size: 14px; font-weight: 500; white-space: nowrap;">+ Add Drug</button>
                        </div>
                    </div>
                    <div class="table-wrapper" style="flex: 1; overflow-y: auto;">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Drug Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock Level</th>
                                    <th>Vendor</th>
                                    <th style="text-align: center;">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="inventory-table-body">
                                <tr><td colspan="8" style="text-align: center;">Loading data from database...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Add Drug Form Overlay (Hidden by Default) -->
            <div id="inventory-add-view" style="display: none; flex: 1; flex-direction: column; align-items: center; padding: 24px;">
                <div class="table-container" style="max-width: 600px; width: 100%; margin-top: 10px;">
                    <div class="table-header">
                        <div style="display: flex; gap: 16px; align-items: center;">
                            <button id="btn-cancel-add-drug" class="btn btn-outline" style="padding: 6px 14px; font-size: 13px;">← Back to List</button>
                            <h3 class="table-title">Register New Product</h3>
                        </div>
                    </div>
                    <div style="padding: 24px;">
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Drug Name *</label>
                            <input type="text" id="add-drug-name" placeholder="e.g. Paracetamol 500mg" style="width: 100%; padding: 10px 14px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
                            <div>
                                <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Category</label>
                                <input type="text" id="add-drug-category" placeholder="e.g. Analgesic" style="width: 100%; padding: 10px 14px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                            </div>
                            <div>
                                <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Unit Price ($) *</label>
                                <input type="number" step="0.01" id="add-drug-price" placeholder="0.00" style="width: 100%; padding: 10px 14px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                            </div>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
                            <div>
                                <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Starting Stock *</label>
                                <input type="number" id="add-drug-stock" placeholder="100" style="width: 100%; padding: 10px 14px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                            </div>
                            <div>
                                <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Supplier / Vendor</label>
                                <select id="add-drug-vendor" style="width: 100%; padding: 10px 14px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                                    <option value="">Select Vendor...</option>
                                </select>
                            </div>
                        </div>
                        <button id="btn-submit-drug" class="btn btn-primary" style="width: 100%; padding: 14px; font-size: 16px; margin-top: 12px; font-weight: 600;">Record Product into Inventory</button>
                    </div>
                </div>
            </div>
        </div>
    `,
    parties: `
        <div class="view-content" style="display: flex; flex-direction: column; height: 100%;">
            <div class="table-container" id="vendor-list-view" style="flex: 1; display: flex; flex-direction: column;">
                <div class="table-header" style="display: flex; flex-wrap: wrap; gap: 16px;">
                    <h3 class="table-title">Registered Vendors & Parties</h3>
                    <div style="display: flex; gap: 12px; flex: 1; min-width: 250px; justify-content: flex-end;">
                        <button class="btn btn-primary" id="btn-show-add-vendor" style="padding: 6px 16px; font-size: 13px; white-space: nowrap;">+ Add Party</button>
                    </div>
                </div>
                <div class="table-wrapper" style="flex: 1; overflow-y: auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Business Name</th>
                                <th>Contact Person</th>
                                <th>Phone Number</th>
                                <th>Email Address</th>
                                <th style="text-align: center;">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="vendor-table-body">
                            <tr><td colspan="5" style="text-align: center;">Loading data from database...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Add Vendor Modal Overlay inside the view -->
            <div id="vendor-add-view" style="display: none; flex: 1; flex-direction: column; align-items: center;">
                <div class="table-container" style="max-width: 600px; width: 100%; margin-top: 24px;">
                    <div class="table-header">
                        <div style="display: flex; gap: 16px; align-items: center;">
                            <button id="btn-cancel-add-vendor" class="btn btn-outline" style="padding: 6px 12px; font-size: 13px;">← Back</button>
                            <h3 class="table-title">Register New Party</h3>
                        </div>
                    </div>
                    <div style="padding: 24px;">
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Business Name *</label>
                            <input type="text" id="add-vendor-name" placeholder="e.g. Cardinal Health" style="width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                        </div>
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Contact Person</label>
                            <input type="text" id="add-vendor-contact" placeholder="John Smith" style="width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                        </div>
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Phone Number</label>
                            <input type="text" id="add-vendor-phone" placeholder="555-0192" style="width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                        </div>
                        <div style="margin-bottom: 24px;">
                            <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Email Address</label>
                            <input type="email" id="add-vendor-email" placeholder="contact@cardinal.com" style="width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); outline: none;">
                        </div>
                        <button id="btn-submit-vendor" class="btn btn-primary" style="width: 100%; padding: 14px; font-size: 15px;">Register Party</button>
                    </div>
                </div>
            </div>
        </div>
    `,
    reports: `
        <div class="view-content" style="display: flex; flex-direction: column; height: 100%;">
            <div class="tab-group" style="margin-bottom: 24px;">
                <button class="tab-btn active" id="btn-report-daily">📅 Daily Report</button>
                <button class="tab-btn" id="btn-report-monthly">📅 Monthly Report</button>
            </div>

            <div class="grid-cards" style="margin-bottom: 24px;">
                <div class="dashboard-card">
                    <div class="card-title">Total Sales Revenue</div>
                    <div class="card-value" id="report-total-sales">$0.00</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-title">Total Purchase Cost</div>
                    <div class="card-value" id="report-total-cost">$0.00</div>
                </div>
                <div class="dashboard-card">
                    <div class="card-title">Net Profit</div>
                    <div class="card-value" id="report-net-profit">$0.00</div>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px; flex: 1; min-height: 400px;">
                <div class="dashboard-card" style="display: flex; flex-direction: column;">
                    <h3 style="margin-bottom: 20px;">Financial Trends</h3>
                    <div style="flex: 1; position: relative;"><canvas id="chart-financial-trends"></canvas></div>
                </div>
                <div class="dashboard-card" style="display: flex; flex-direction: column;">
                    <h3 style="margin-bottom: 20px;">Sales by Category</h3>
                    <div style="flex: 1; position: relative;"><canvas id="chart-sales-categories"></canvas></div>
                </div>
            </div>
        </div>
    `,
    settings: `
        <div class="view-content">
            <div class="dashboard-card" style="max-width: 500px;">
                <h3 style="margin-bottom: 20px;">User Profile Settings</h3>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px;">Display Name</label>
                    <input type="text" id="settings-user-name" style="width: 100%; padding: 10px 14px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); outline: none;">
                </div>
                <button id="btn-save-settings" class="btn btn-primary" style="width: 100%; padding: 12px;">Save Profile Changes</button>
            </div>
            <div class="dashboard-card" style="max-width: 500px; margin-top: 24px;">
                <h3>System Information</h3>
                <p style="margin-top: 12px; color: var(--text-secondary); font-size: 14px;">Version: 1.5.0 Modular</p>
                <p style="color: var(--text-secondary); font-size: 14px;">Database: SQLite 3.x</p>
            </div>
        </div>
    `,
    about: `
        <div class="view-content" style="max-width: 900px; margin: 0 auto; padding: 40px 20px;">
            <div style="text-align: center; margin-bottom: 60px;">
                <img src="../docs/meditrax_branding_logo_1774749439614.png" alt="Meditrax Logo" style="width: 250px; margin-bottom: 24px;">
                <h1 style="font-size: 32px; font-weight: 700; margin-bottom: 12px; color: var(--text-primary);">The Future of Pharmacy Management</h1>
                <p style="font-size: 18px; color: var(--text-secondary);">Modern Retail POS for Medical Vendors</p>
            </div>

            <div class="dashboard-card" style="margin-bottom: 48px; line-height: 1.8;">
                <h3 class="table-title" style="margin-bottom: 20px;">Transformation Through Intelligence</h3>
                <p>The modern pharmacy is no longer just a dispensary; it is a critical node in the healthcare ecosystem. Meditrax was built to modernize this experience, providing an intelligent, high-speed interface that puts pharmacists in control while providing life-saving data accuracy.</p>
            </div>

            <div style="margin-bottom: 60px;">
                <h2 style="font-size: 24px; font-weight: 600; margin-bottom: 24px; text-align: center;">Premium Design Meets Medical Precision</h2>
                <img src="../docs/pharmacy_pos_mockup_1774749401294.png" alt="Pharmacy Mockup" style="width: 100%; border-radius: var(--border-radius-lg); box-shadow: var(--shadow-lg); margin-bottom: 32px;">
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                    <div class="dashboard-card" style="padding: 20px;">
                        <h4 style="color: var(--primary-color); margin-bottom: 10px;">Speed-of-Thought Search</h4>
                        <p style="font-size: 14px; color: var(--text-secondary);">Find any drug or vendor instantly with our optimized local database engine.</p>
                    </div>
                    <div class="dashboard-card" style="padding: 20px;">
                        <h4 style="color: var(--primary-color); margin-bottom: 10px;">Smart Inventory</h4>
                        <p style="font-size: 14px; color: var(--text-secondary);">Automated alerts prevent stock-outs of critical medication before they happen.</p>
                    </div>
                    <div class="dashboard-card" style="padding: 20px;">
                        <h4 style="color: var(--primary-color); margin-bottom: 10px;">Data Security</h4>
                        <p style="font-size: 14px; color: var(--text-secondary);">Your customer and financial data resides locally on your hardware for 100% privacy.</p>
                    </div>
                    <div class="dashboard-card" style="padding: 20px;">
                        <h4 style="color: var(--primary-color); margin-bottom: 10px;">Regulatory Ready</h4>
                        <p style="font-size: 14px; color: var(--text-secondary);">Maintains detailed transaction logs and customer identity records automatically.</p>
                    </div>
                </div>
            </div>

            <div style="margin-bottom: 60px;">
                <h2 style="font-size: 24px; font-weight: 600; margin-bottom: 24px; text-align: center;">See Your Business Grow</h2>
                <img src="../docs/meditrax_analytics_concept_1774749417397.png" alt="Analytics Concept" style="width: 100%; border-radius: var(--border-radius-lg); box-shadow: var(--shadow-lg); margin-bottom: 32px;">
                
                <div class="table-container" style="padding: 32px;">
                    <h3 class="table-title" style="margin-bottom: 16px;">Actionable Insights</h3>
                    <p style="margin-bottom: 20px;">Meditrax doesn't just record sales; it analyzes them. Our built-in reporting engine provides real-time revenue vs. cost visualizations, category performance audits, and monthly forecasting.</p>
                    <div style="display: flex; gap: 20px; flex-wrap: wrap;">
                        <span class="badge badge-success">Profit Tracking</span>
                        <span class="badge badge-warning">Category Audits</span>
                        <span class="badge badge-primary">Inventory Prediction</span>
                    </div>
                </div>
            </div>

            <div style="text-align: center; border-top: 1px solid var(--border-color); padding-top: 40px; color: var(--text-secondary);">
                <p style="margin-bottom: 8px;">Meditrax Systems is committed to the digital transformation of local healthcare.</p>
                <p><strong>Ready to modernize your pharmacy?</strong></p>
                <p style="margin-top: 12px; font-weight: 600; color: var(--primary-color);">contact@meditrax-systems.com</p>
                <p style="font-size: 12px; margin-top: 32px;">© 2026 Meditrax POS Solutions. All rights reserved.</p>
            </div>
        </div>
    `
};

export const viewTitles = {
    dashboard: 'Dashboard',
    sales: 'Sales Engine (POS)',
    inventory: 'Drug Inventory',
    parties: 'Parties & Vendors',
    reports: 'Financial Reports',
    settings: 'App Settings',
    about: 'About Meditrax'
};
