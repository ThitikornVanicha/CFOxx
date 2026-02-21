// ============================================
// Revenue & COGS Sub-Template
// Editable detail → feeds Income Statement
// ============================================

const RevenueCOGSTemplate = (() => {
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
        const rev = BusinessData.revenue;
        const cogs = BusinessData.cogs;
        const gp = M.map((_, i) => rev.monthly[i] - cogs.monthly[i]);
        const gm = M.map((_, i) => rev.monthly[i] > 0 ? ((rev.monthly[i] - cogs.monthly[i]) / rev.monthly[i] * 100) : 0);
        const totalRev = rev.monthly.reduce((a, b) => a + b, 0);
        const totalCogs = cogs.monthly.reduce((a, b) => a + b, 0);
        const totalGP = totalRev - totalCogs;

        c.innerHTML = `
        <div class="content-header">
            <h1>💵 Revenue & COGS</h1>
            <p>Monthly revenue and cost of goods sold — feeds into Income Statement</p>
        </div>

        <div class="cards-grid">
            <div class="card">
                <div class="card-label">Annual Revenue</div>
                <div class="card-value">${fmt(totalRev)}</div>
                <div class="card-footer">Unit Price: ฿${rev.unitPrice.toLocaleString()}</div>
            </div>
            <div class="card">
                <div class="card-label">Annual COGS</div>
                <div class="card-value" style="color:var(--red)">${fmt(totalCogs)}</div>
                <div class="card-footer">Unit Cost: ฿${cogs.unitCost.toLocaleString()}</div>
            </div>
            <div class="card">
                <div class="card-label">Gross Profit</div>
                <div class="card-value" style="color:${totalGP >= 0 ? 'var(--green)' : 'var(--red)'}">${fmt(totalGP)}</div>
                <div class="card-footer">Margin: ${totalRev > 0 ? ((totalGP / totalRev) * 100).toFixed(1) : '0'}%</div>
            </div>
        </div>

        <div class="card mb-24">
            <div class="card-label" style="margin-bottom:12px;">Unit Economics</div>
            <div class="grid-3">
                <div>
                    <label class="input-label">Unit Price (฿)</label>
                    <input type="number" class="field-input" value="${rev.unitPrice}"
                        onchange="RevenueCOGSTemplate.updateUnitPrice(this.value)">
                </div>
                <div>
                    <label class="input-label">Unit Cost (฿)</label>
                    <input type="number" class="field-input" value="${cogs.unitCost}"
                        onchange="RevenueCOGSTemplate.updateUnitCost(this.value)">
                </div>
                <div>
                    <label class="input-label">Margin per Unit</label>
                    <div style="font-size:24px;font-weight:700;color:var(--green);padding-top:4px;">
                        ฿${(rev.unitPrice - cogs.unitCost).toLocaleString()}
                    </div>
                </div>
            </div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h3>Monthly Breakdown</h3>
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
                    <tr class="row-category"><td colspan="${M.length + 2}">Revenue</td></tr>
                    ${editRow('Units Sold', 'units', rev.unitsSold, rev.unitsSold.reduce((a, b) => a + b, 0), false)}
                    ${compRowArr('Revenue', rev.monthly, totalRev)}

                    <tr><td colspan="${M.length + 2}" style="height:8px;border:none;"></td></tr>

                    <tr class="row-category"><td colspan="${M.length + 2}">Cost of Goods Sold</td></tr>
                    ${compRowArr('COGS', cogs.monthly, totalCogs, true)}

                    <tr><td colspan="${M.length + 2}" style="height:8px;border:none;"></td></tr>

                    ${compRowArr('Gross Profit', gp, totalGP, false, 'row-total')}
                    <tr class="row-sub">
                        <td>Gross Margin</td>
                        ${gm.map(v => `<td style="color:var(--text-muted)">${v.toFixed(1)}%</td>`).join('')}
                        <td style="color:var(--text-muted)">${totalRev > 0 ? ((totalGP / totalRev) * 100).toFixed(1) : '0'}%</td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>
        `;
    }

    function editRow(label, key, vals, total, isCurrency) {
        return `<tr class="row-sub">
            <td>${label}</td>
            ${vals.map((v, i) => `<td>
                <input type="text" value="${isCurrency ? v.toLocaleString() : v}"
                    data-key="${key}" data-index="${i}"
                    onchange="RevenueCOGSTemplate.updateCell(this)" onfocus="this.select()"/>
            </td>`).join('')}
            <td style="font-weight:600;">${isCurrency ? fmt(total) : total.toLocaleString()}</td>
        </tr>`;
    }

    function compRowArr(label, vals, total, isNeg, cls) {
        return `<tr class="${cls || 'row-subtotal'}">
            <td>${label}</td>
            ${vals.map(v => `<td style="color:${(isNeg || v < 0) ? 'var(--red)' : v > 0 ? 'var(--green)' : 'var(--text-secondary)'}">${fmt(isNeg ? -Math.abs(v) : v)}</td>`).join('')}
            <td style="font-weight:700;color:${(isNeg || total < 0) ? 'var(--red)' : 'var(--green)'}">${fmt(isNeg ? -Math.abs(total) : total)}</td>
        </tr>`;
    }

    function updateCell(input) {
        const key = input.dataset.key;
        const idx = parseInt(input.dataset.index);
        const num = parseFloat(input.value.replace(/[^0-9.-]/g, '')) || 0;

        if (key === 'units') {
            const rev = BusinessData.revenue;
            rev.unitsSold[idx] = num;
            // Recalc revenue and cogs from units
            rev.monthly[idx] = num * rev.unitPrice;
            BusinessData.setRevenue(rev);
            const cogs = BusinessData.cogs;
            cogs.monthly[idx] = num * cogs.unitCost;
            BusinessData.setCOGS(cogs);
        }
        render('content-main');
    }

    function updateUnitPrice(val) {
        const price = parseFloat(val) || 0;
        const rev = BusinessData.revenue;
        rev.unitPrice = price;
        for (let i = 0; i < 12; i++) rev.monthly[i] = rev.unitsSold[i] * price;
        BusinessData.setRevenue(rev);
        render('content-main');
    }

    function updateUnitCost(val) {
        const cost = parseFloat(val) || 0;
        const cogs = BusinessData.cogs;
        cogs.unitCost = cost;
        const rev = BusinessData.revenue;
        for (let i = 0; i < 12; i++) cogs.monthly[i] = rev.unitsSold[i] * cost;
        BusinessData.setCOGS(cogs);
        render('content-main');
    }

    return { render, updateCell, updateUnitPrice, updateUnitCost };
})();
