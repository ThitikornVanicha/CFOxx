// ============================================
// Booth / Customer Detail Sub-Template
// ============================================

const BoothCustomerTemplate = (() => {
    const M = BusinessData.MONTHS;

    function fmt(n) {
        if (!n && n !== 0) return '—';
        const p = n < 0 ? '-' : '';
        const a = Math.abs(n);
        if (a >= 1e6) return p + '฿' + (a / 1e6).toFixed(1) + 'M';
        if (a >= 1e3) return p + '฿' + (a / 1e3).toFixed(0) + 'K';
        return p + '฿' + a.toLocaleString();
    }

    function render(containerId) {
        const c = document.getElementById(containerId);
        if (!c) return;
        const bc = BusinessData.boothCustomer;
        const totalAnn = bc.monthly.reduce((a, b) => a + b, 0);

        c.innerHTML = `
        <div class="content-header">
            <h1>🎪 Booth / Customer Acquisition</h1>
            <p>Trade shows, events, and direct customer acquisition costs</p>
        </div>

        <div class="cards-grid" style="grid-template-columns:1fr 1fr;">
            <div class="card">
                <div class="card-label">Annual Spend</div>
                <div class="card-value">${fmt(totalAnn)}</div>
            </div>
            <div class="card">
                <div class="card-label">Monthly Average</div>
                <div class="card-value" style="font-size:24px;">${fmt(totalAnn / 12)}</div>
            </div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h3>Monthly Booth / Customer Costs</h3>
                <span class="linked-badge">🔗 Linked to Income Statement</span>
            </div>
            <div style="overflow-x:auto;">
            <table>
                <thead>
                    <tr>
                        <th style="min-width:140px;">Item</th>
                        ${M.map(m => `<th style="min-width:85px;">${m}</th>`).join('')}
                        <th style="min-width:90px;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="row-sub">
                        <td>Booth / Customer</td>
                        ${bc.monthly.map((v, i) => `<td>
                            <input type="text" value="${v.toLocaleString()}" data-index="${i}"
                                onchange="BoothCustomerTemplate.updateCell(this)" onfocus="this.select()"/>
                        </td>`).join('')}
                        <td style="font-weight:600;">${fmt(totalAnn)}</td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>
        `;
    }

    function updateCell(input) {
        const idx = parseInt(input.dataset.index);
        const num = parseFloat(input.value.replace(/[^0-9.-]/g, '')) || 0;
        const bc = BusinessData.boothCustomer;
        bc.monthly[idx] = num;
        BusinessData.setBoothCustomer(bc);
        render('content-main');
    }

    return { render, updateCell };
})();
