let salesChart = null;
let categoryChart = null;

export async function initReportsView(app) {
    const btnDaily = document.getElementById('btn-report-daily');
    const btnMonthly = document.getElementById('btn-report-monthly');
    
    if (btnDaily && btnMonthly) {
        btnDaily.addEventListener('click', () => {
            btnDaily.classList.add('active');
            btnMonthly.classList.remove('active');
            loadReportsData('daily');
        });
        
        btnMonthly.addEventListener('click', () => {
            btnMonthly.classList.add('active');
            btnDaily.classList.remove('active');
            loadReportsData('monthly');
        });
    }

    // Default load
    await loadReportsData('daily');
}

async function loadReportsData(period) {
    if (!window.api || !window.api.getReportsData) return;
    
    try {
        const data = await window.api.getReportsData(period);
        
        // Update Summary Widgets
        const totalSales = data.sales.reduce((sum, s) => sum + s.value, 0);
        const totalCost = data.purchases.reduce((sum, p) => sum + p.value, 0);
        const netProfit = totalSales - totalCost;

        document.getElementById('report-total-sales').textContent = `$${totalSales.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
        document.getElementById('report-total-cost').textContent = `$${totalCost.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
        const profitEl = document.getElementById('report-net-profit');
        profitEl.textContent = `$${netProfit.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
        profitEl.style.color = netProfit >= 0 ? 'var(--success-color)' : 'var(--danger-color)';

        // Render Charts
        renderFinancialTrends(data.sales, data.purchases);
        renderCategoryPie(data.salesByCategory);
        
    } catch (err) {
        console.error('Failed to load reports data:', err);
    }
}

function renderFinancialTrends(salesData, purchaseData) {
    const ctx = document.getElementById('chart-financial-trends')?.getContext('2d');
    if (!ctx || !window.Chart) return;

    if (salesChart) salesChart.destroy();

    const labels = Array.from(new Set([...salesData.map(s => s.label), ...purchaseData.map(p => p.label)])).sort();

    salesChart = new window.Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Sales Revenue',
                    data: labels.map(l => salesData.find(s => s.label === l)?.value || 0),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Purchase Cost',
                    data: labels.map(l => purchaseData.find(p => p.label === l)?.value || 0),
                    borderColor: '#ef4444',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 6, boxHeight: 6 } }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

function renderCategoryPie(categoryData) {
    const ctx = document.getElementById('chart-sales-categories')?.getContext('2d');
    if (!ctx || !window.Chart) return;

    if (categoryChart) categoryChart.destroy();

    categoryChart = new window.Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categoryData.map(c => c.label),
            datasets: [{
                data: categoryData.map(c => c.value),
                backgroundColor: [
                    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6366f1'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 6, boxHeight: 6, padding: 20 } }
            },
            cutout: '70%'
        }
    });
}
