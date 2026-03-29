export async function loadDashboardData(app) {
    if (!window.api || !window.api.getDashboardStats) return;
    
    try {
        const stats = await window.api.getDashboardStats();
        
        // Populate Metric Bubbles
        const dashSales = document.getElementById('dash-total-sales');
        const dashHealth = document.getElementById('dash-inventory-health');
        const dashOrders = document.getElementById('dash-total-orders');
        
        // Dashboard Card Quick Navigation (re-attach listeners to new DOM)
        const dashSalesCard = document.getElementById('dash-sales-card');
        const dashStockCard = document.getElementById('dash-stock-card');

        if (dashSalesCard) {
            dashSalesCard.addEventListener('click', () => {
                window.location.hash = '#sales';
                setTimeout(() => {
                    const tabHistory = document.getElementById('tab-history');
                    if (tabHistory) tabHistory.click();
                }, 100);
            });
        }

        if (dashStockCard) {
            dashStockCard.addEventListener('click', () => {
                window.location.hash = '#inventory';
            });
        }

        if (dashSales) dashSales.textContent = '$' + (stats.dailySales || 0).toFixed(2);
        if (dashHealth) dashHealth.textContent = stats.lowStockWarnings || 0;
        if (dashOrders) dashOrders.textContent = stats.totalOrdersMonth || 0;

        // Populate Table
        const tbody = document.getElementById('dash-recent-txn-body');
        if (tbody) {
            if (!stats.recentTransactions || stats.recentTransactions.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No recent transactions.</td></tr>';
            } else {
                tbody.innerHTML = stats.recentTransactions.map(sale => {
                    const date = new Date(sale.timestamp + 'Z').toLocaleString();
                    return `
                        <tr>
                            <td><strong>#TXN-${sale.id.toString().padStart(4, '0')}</strong></td>
                            <td style="color: var(--text-secondary);">${date}</td>
                            <td>${sale.customer_name || 'Anonymous'}</td>
                            <td>$${sale.tax.toFixed(2)}</td>
                            <td style="font-weight: 600;">$${sale.total_amount.toFixed(2)}</td>
                            <td><span class="badge badge-success">${sale.status}</span></td>
                        </tr>
                    `;
                }).join('');
            }
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}
