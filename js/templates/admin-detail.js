// ============================================
// Admin Detail Sub-Template
// Salaries, Office, Other → feeds IS
// ============================================

const AdminDetailTemplate = (() => {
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
        const adm = BusinessData.admin;
        const totalAnn = adm.totalMonthly.reduce((a, b) => a + b, 0);
        const salTot = adm.salaries.reduce((a, b) => a + b, 0);
        const offTot = adm.office.reduce((a, b) => a + b, 0);
        const othTot = adm.other.reduce((a, b) => a + b, 0);

        c.innerHTML = `
        <div class="content-header">
            <h1>🏛️ Admin & G&A</h1>
            <p>Administrative expenses — salaries, office, and general expenses</p>
        </div>

        <div class="cards-grid">
            <div class="card">
                <div class="card-label">Total Admin Expenses</div>
                <div class="card-value">${fmt(totalAnn)}</div>
                <div class="card-footer">Annual total</div>
            </div>
            <div class="card">
                <div class="card-label">Salaries</div>
                <div class="card-value" style="font-size:24px;">${fmt(salTot)}</div>
                <div class="card-footer">${totalAnn > 0 ? ((salTot / totalAnn) * 100).toFixed(0) : '0'}% of admin</div>
            </div>
            <div class="card">
                <div class="card-label">Monthly Average</div>
                <div class="card-value" style="font-size:24px;">${fmt(totalAnn / 12)}</div>
            </div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h3>Monthly Admin Expenses</h3>
                <span class="linked-badge">🔗 Linked to Income Statement</span>
            </div>
            <div style="overflow-x:auto;">
            <table>
                <thead>
                    <tr>
                        <th style="min-width:140px;">Category</th>
                        ${M.map(m => `<th style="min-width:85px;">${m}</th>`).join('')}
                        <th style="min-width:90px;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${editRow('Salaries & Wages', 'salaries', adm.salaries, salTot)}
                    ${editRow('Office & Rent', 'office', adm.office, offTot)}
                    ${editRow('Other G&A', 'other', adm.other, othTot)}
                    <tr class="row-total">
                        <td>Total Admin</td>
                        ${adm.totalMonthly.map(v => `<td>${fmt(v)}</td>`).join('')}
                        <td>${fmt(totalAnn)}</td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>
        `;
    }

    function editRow(label, key, vals, total) {
        return `<tr class="row-sub">
            <td>${label}</td>
            ${vals.map((v, i) => `<td>
                <input type="text" value="${v.toLocaleString()}" data-key="${key}" data-index="${i}"
                    onchange="AdminDetailTemplate.updateCell(this)" onfocus="this.select()"/>
            </td>`).join('')}
            <td style="font-weight:600;">${fmt(total)}</td>
        </tr>`;
    }

    function updateCell(input) {
        const key = input.dataset.key;
        const idx = parseInt(input.dataset.index);
        const num = parseFloat(input.value.replace(/[^0-9.-]/g, '')) || 0;
        const adm = BusinessData.admin;
        adm[key][idx] = num;
        BusinessData.setAdmin(adm);
        render('content-main');
    }

    return { render, updateCell };
})();
