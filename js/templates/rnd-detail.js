// ============================================
// R&D Detail Sub-Template
// Research & Development expenses → feeds IS
// ============================================

const RnDDetailTemplate = (() => {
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
        const rnd = BusinessData.rnd;
        const totalAnn = rnd.monthly.reduce((a, b) => a + b, 0);

        c.innerHTML = `
        <div class="content-header">
            <h1>🔬 Research & Development</h1>
            <p>R&D expenses — product development and research costs</p>
        </div>

        <div class="cards-grid" style="grid-template-columns:1fr 1fr;">
            <div class="card">
                <div class="card-label">Total R&D Budget</div>
                <div class="card-value">${fmt(rnd.totalBudget)}</div>
                <div class="card-footer">Planned total budget</div>
            </div>
            <div class="card">
                <div class="card-label">Annual R&D Spend</div>
                <div class="card-value" style="font-size:24px;">${fmt(totalAnn)}</div>
                <div class="card-footer">Monthly avg: ${fmt(totalAnn / 12)}</div>
            </div>
        </div>

        <div class="card mb-24">
            <div class="card-label" style="margin-bottom:8px;">Total R&D Budget (฿)</div>
            <input type="number" class="field-input" value="${rnd.totalBudget}" style="max-width:300px;"
                onchange="RnDDetailTemplate.updateBudget(this.value)">
            <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">Change this to auto-distribute evenly across months</div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h3>Monthly R&D Expenses</h3>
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
                        <td>R&D Expense</td>
                        ${rnd.monthly.map((v, i) => `<td>
                            <input type="text" value="${v.toLocaleString()}" data-index="${i}"
                                onchange="RnDDetailTemplate.updateCell(this)" onfocus="this.select()"/>
                        </td>`).join('')}
                        <td style="font-weight:600;">${fmt(totalAnn)}</td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>

        <div class="card">
            <div class="card-label" style="margin-bottom:8px;">R&D Spend Trend</div>
            <div class="bar-chart" style="height:120px;">
                ${rnd.monthly.map((v, i) => {
            const max = Math.max(...rnd.monthly, 1);
            const h = max > 0 ? (v / max * 100) : 0;
            return `<div class="bar-col">
                        <div class="bar-value">${fmt(v)}</div>
                        <div class="bar" style="height:${Math.max(h, 3)}%;"></div>
                        <div class="bar-label">${M[i]}</div>
                    </div>`;
        }).join('')}
            </div>
        </div>
        `;
    }

    function updateCell(input) {
        const idx = parseInt(input.dataset.index);
        const num = parseFloat(input.value.replace(/[^0-9.-]/g, '')) || 0;
        const rnd = BusinessData.rnd;
        rnd.monthly[idx] = num;
        BusinessData.setRnD(rnd);
        render('content-main');
    }

    function updateBudget(val) {
        const budget = parseFloat(val) || 0;
        const monthly = Math.round(budget / 12);
        BusinessData.setRnD({
            totalBudget: budget,
            monthly: BusinessData.emptyMonths(monthly),
        });
        render('content-main');
    }

    return { render, updateCell, updateBudget };
})();
