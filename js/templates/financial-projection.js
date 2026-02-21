// ============================================
// Financial Projection — FY1–FY5 (Standalone)
// Separate from current data
// ============================================

const FinancialProjectionTemplate = (() => {
    const FY = ['FY1', 'FY2', 'FY3', 'FY4', 'FY5'];

    function fmt(n) {
        if (n === null || n === undefined) return '—';
        const p = n < 0 ? '-' : '';
        const a = Math.abs(n);
        if (a >= 1e6) return p + '฿' + (a / 1e6).toFixed(2) + 'M';
        if (a >= 1e3) return p + '฿' + (a / 1e3).toFixed(0) + 'K';
        return p + '฿' + a.toLocaleString();
    }

    function fmtBig(n) {
        const a = Math.abs(n);
        if (a >= 1e6) return { whole: '฿' + Math.floor(a / 1e6).toLocaleString(), decimal: ((a % 1e6) / 1e6).toFixed(2).substring(1) + 'M' };
        if (a >= 1e3) return { whole: '฿' + Math.floor(a / 1e3).toLocaleString(), decimal: 'K' };
        return { whole: '฿' + Math.floor(a).toLocaleString(), decimal: '' };
    }

    function render(containerId) {
        const c = document.getElementById(containerId);
        if (!c) return;
        const p = BusinessData.getProjection();
        const last = 4;
        const revB = fmtBig(p.revenue[last]);
        const niB = fmtBig(Math.abs(p.netIncome[last]));
        const gm = p.revenue.map((r, i) => r > 0 ? ((r - p.cogs[i]) / r * 100) : 0);
        const growth = p.revenue.map((r, i) => i === 0 ? null : p.revenue[i - 1] > 0 ? ((r - p.revenue[i - 1]) / p.revenue[i - 1] * 100) : 0);

        // Calculations for Metrics
        const totalCosts = p.revenue.map((r, i) => p.cogs[i] + p.marketing[i] + p.admin[i] + p.rnd[i] + p.amortization[i]);

        // CAGR (Revenue)
        let cagrRev = 0;
        if (p.revenue[0] > 0 && p.revenue[last] > 0) {
            cagrRev = (Math.pow(p.revenue[last] / p.revenue[0], 1 / 4) - 1) * 100;
        }

        // CAGR (Net Income) - only if positive start
        let cagrNI = 0;
        if (p.netIncome[0] > 0 && p.netIncome[last] > 0) {
            cagrNI = (Math.pow(p.netIncome[last] / p.netIncome[0], 1 / 4) - 1) * 100;
        }

        // Break-even Year
        let breakEvenYear = "—";
        for (let i = 0; i < 5; i++) {
            if (p.netIncome[i] > 0) {
                breakEvenYear = "Year " + (i + 1);
                break;
            }
        }

        // ROI (Total Revenue Growth)
        let roi = 0;
        if (p.revenue[0] > 0) {
            roi = ((p.revenue[last] - p.revenue[0]) / p.revenue[0]) * 100;
        }

        c.innerHTML = `
        <div class="content-header" style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
                <h1 style="color:var(--text-primary);">📈 Financial Projection</h1>
                <p>FY1–FY5 Projected Overview <span class="badge-projection" style="background:var(--accent-primary); color:#000; font-weight:700;">Projection Only</span></p>
            </div>
            <button class="top-bar-btn" onclick="FinancialProjectionTemplate.exportCSV()">📤 Export CSV</button>
        </div>

        <!-- Metric Highlight Boxes - Reimagined in Green/Black -->
        <div style="display:flex; gap:16px; margin-bottom:24px;">
            <div class="metric-box highlight-box" style="background:rgba(16, 185, 129, 0.1); border:1px solid rgba(16, 185, 129, 0.2); color:var(--accent-primary); flex:1; padding:16px; border-radius:var(--radius-md); text-align:center; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.05); backdrop-filter:blur(8px);">
                <div style="font-size:10px; text-transform:uppercase; font-weight:700; opacity:0.7; color:var(--text-muted);">Break-even</div>
                <div style="font-size:24px; font-weight:800; line-height:1.2;">${breakEvenYear}</div>
            </div>
            <div class="metric-box highlight-box" style="background:rgba(16, 185, 129, 0.1); border:1px solid rgba(16, 185, 129, 0.2); color:var(--accent-primary); flex:1; padding:16px; border-radius:var(--radius-md); text-align:center; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.05); backdrop-filter:blur(8px);">
                <div style="font-size:10px; text-transform:uppercase; font-weight:700; opacity:0.7; color:var(--text-muted);">ROI</div>
                <div style="font-size:24px; font-weight:800; line-height:1.2;">${roi.toFixed(0)}%</div>
            </div>
            <div class="metric-box highlight-box" style="background:rgba(16, 185, 129, 0.1); border:1px solid rgba(16, 185, 129, 0.2); color:var(--accent-primary); flex:1; padding:16px; border-radius:var(--radius-md); text-align:center; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.05); backdrop-filter:blur(8px);">
                <div style="font-size:10px; text-transform:uppercase; font-weight:700; opacity:0.7; color:var(--text-muted);">CAGR (Rev)</div>
                <div style="font-size:24px; font-weight:800; line-height:1.2;">${cagrRev.toFixed(0)}%</div>
            </div>
            <div class="metric-box highlight-box" style="background:rgba(16, 185, 129, 0.1); border:1px solid rgba(16, 185, 129, 0.2); color:var(--accent-primary); flex:1; padding:16px; border-radius:var(--radius-md); text-align:center; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.05); backdrop-filter:blur(8px);">
                <div style="font-size:10px; text-transform:uppercase; font-weight:700; opacity:0.7; color:var(--text-muted);">CAGR (Profit)</div>
                <div style="font-size:24px; font-weight:800; line-height:1.2;">${cagrNI > 0 ? cagrNI.toFixed(0) + '%' : '—'}</div>
            </div>
        </div>

        <!-- Line Chart Card -->
        <div class="card" style="margin-bottom:28px; padding:32px; background:var(--bg-card); border:1px solid var(--border-color); box-shadow: var(--shadow-glow);">
            <div class="card-label" style="color:var(--text-muted); text-transform:uppercase; letter-spacing:1px; font-size:11px;">5-Year Financial Projection Growth Map</div>
            <div style="height:340px; width:100%; margin-top:20px; position:relative;">
                ${renderProjectionLineChart(p.revenue, totalCosts, p.netIncome)}
            </div>
            <div style="display:flex; justify-content:center; gap:24px; margin-top:30px; font-size:11px;">
                <div style="display:flex; align-items:center; gap:8px;"><span style="width:12px; height:4px; border-radius:2px; background:var(--accent-primary); box-shadow:0 0 10px var(--accent-primary);"></span> <span style="color:var(--text-secondary)">Revenue Goal</span></div>
                <div style="display:flex; align-items:center; gap:8px;"><span style="width:12px; height:4px; border-radius:2px; background:var(--text-muted);"></span> <span style="color:var(--text-secondary)">Total Costs</span></div>
                <div style="display:flex; align-items:center; gap:8px;"><span style="width:12px; height:4px; border-radius:2px; background:var(--green); opacity:0.6;"></span> <span style="color:var(--text-secondary)">Net Income</span></div>
            </div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h3>Detailed Projections — FY1 to FY5</h3>
                <span style="font-size:11px;color:var(--yellow);display:flex;align-items:center;gap:4px;">
                    ⚠️ This is a one-time projection, not linked to current data
                </span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Line Item</th>
                        ${FY.map(f => `<th>${f}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${editRow('Revenue', 'revenue', p.revenue, 'row-category')}
                    ${editRow('COGS', 'cogs', p.cogs, 'row-sub')}
                    ${compRow('Gross Profit', p.grossProfit, 'row-subtotal')}
                    ${pctRow('Gross Margin', gm)}

                    <tr><td colspan="${FY.length + 1}" style="height:8px;border:none;"></td></tr>

                    <tr class="row-category"><td colspan="${FY.length + 1}">Operating Expenses</td></tr>
                    ${editRow('Marketing', 'marketing', p.marketing, 'row-sub')}
                    ${editRow('Admin & G&A', 'admin', p.admin, 'row-sub')}
                    ${editRow('R&D', 'rnd', p.rnd, 'row-sub')}
                    ${compRow('Total OpEx', p.totalOpex, 'row-subtotal')}

                    <tr><td colspan="${FY.length + 1}" style="height:8px;border:none;"></td></tr>

                    ${compRow('EBITDA', p.ebitda, 'row-subtotal')}
                    ${editRow('Amortization', 'amortization', p.amortization, 'row-sub')}
                    ${compRow('Net Income', p.netIncome, 'row-total')}
                </tbody>
            </table>
        </div>
        `;
    }

    function renderProjectionLineChart(rev, cost, ni) {
        const width = 1000;
        const height = 300;
        const padding = 40;

        // Find scale
        const allVals = [...rev, ...cost, ...ni];
        const maxVal = Math.max(...allVals, 1000000);
        const minVal = Math.min(...allVals, 0);
        const range = maxVal - minVal;

        const getY = (v) => height - ((v - minVal) / range * (height - padding * 2)) - padding;
        const getX = (i) => (i / 4) * (width - padding * 2) + padding;

        const revPoints = rev.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
        const costPoints = cost.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
        const niPoints = ni.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');

        return `
        <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:100%; overflow:visible;">
            <!-- Grid Lines -->
            <line x1="${padding}" y1="${getY(0)}" x2="${width - padding}" y2="${getY(0)}" stroke="rgba(255,255,255,0.1)" stroke-width="1" />
            
            <!-- X-Axis Labels -->
            ${FY.map((f, i) => `
                <text x="${getX(i)}" y="${height}" fill="var(--text-muted)" font-size="12" text-anchor="middle">${f}</text>
            `).join('')}

            <!-- Revenue Line (Glowing Green) -->
            <polyline points="${revPoints}" fill="none" stroke="var(--accent-primary)" stroke-width="3" stroke-linejoin="round" style="filter: drop-shadow(0 0 8px var(--accent-primary)40);" />
            ${rev.map((v, i) => `
                <circle cx="${getX(i)}" cy="${getY(v)}" r="4" fill="var(--accent-primary)" />
                <text x="${getX(i)}" y="${getY(v) - 12}" fill="var(--accent-primary)" font-size="11" font-weight="700" text-anchor="middle">${fmtShort(v)}</text>
            `).join('')}

            <!-- Cost Line (Muted Grey Dashed) -->
            <polyline points="${costPoints}" fill="none" stroke="var(--text-muted)" stroke-width="2" stroke-dasharray="8,4" />
            ${cost.map((v, i) => `
                <text x="${getX(i)}" y="${getY(v) - 12}" fill="var(--text-muted)" font-size="11" text-anchor="middle">${fmtShort(v)}</text>
            `).join('')}

            <!-- Net Income Line (Solid Green Muted) -->
            <polyline points="${niPoints}" fill="none" stroke="var(--green)" stroke-width="2" stroke-opacity="0.5" />
            ${ni.map((v, i) => `
                <text x="${getX(i)}" y="${getY(v) + 16}" fill="var(--green)" fill-opacity="0.8" font-size="11" font-weight="600" text-anchor="middle">${fmtShort(v)}</text>
            `).join('')}
        </svg>
        `;
    }

    function fmtShort(n) {
        const a = Math.abs(n);
        const s = n < 0 ? '-' : '';
        if (a >= 1e6) return s + (a / 1e6).toFixed(1) + 'M';
        if (a >= 1e3) return s + (a / 1e3).toFixed(0) + 'K';
        return s + a.toLocaleString();
    }

    function editRow(label, key, vals, cls) {
        return `<tr class="${cls}">
            <td>${label}</td>
            ${vals.map((v, i) => `<td>
                <input type="text" value="${v.toLocaleString()}" data-key="${key}" data-index="${i}"
                    onchange="FinancialProjectionTemplate.updateVal(this)" onfocus="this.select()"/>
            </td>`).join('')}
        </tr>`;
    }

    function compRow(label, vals, cls) {
        return `<tr class="${cls}">
            <td>${label}</td>
            ${vals.map(v => `<td style="color:${v >= 0 ? 'var(--green)' : 'var(--red)'}">${fmt(v)}</td>`).join('')}
        </tr>`;
    }

    function pctRow(label, vals) {
        return `<tr class="row-sub">
            <td>${label}</td>
            ${vals.map(v => `<td style="color:var(--text-muted)">${v.toFixed(1)}%</td>`).join('')}
        </tr>`;
    }

    function updateVal(input) {
        const key = input.dataset.key;
        const idx = parseInt(input.dataset.index);
        const num = parseFloat(input.value.replace(/[^0-9.-]/g, '')) || 0;
        const proj = BusinessData.projection;
        proj[key][idx] = num;
        BusinessData.setProjection(proj);
        render('content-main');
    }

    function exportCSV() {
        const p = BusinessData.getProjection();
        let csv = 'Line Item,' + FY.join(',') + '\n';
        csv += 'Revenue,' + p.revenue.join(',') + '\n';
        csv += 'COGS,' + p.cogs.join(',') + '\n';
        csv += 'Gross Profit,' + p.grossProfit.join(',') + '\n';
        csv += 'Marketing,' + p.marketing.join(',') + '\n';
        csv += 'Admin,' + p.admin.join(',') + '\n';
        csv += 'R&D,' + p.rnd.join(',') + '\n';
        csv += 'Amortization,' + p.amortization.join(',') + '\n';
        csv += 'Net Income,' + p.netIncome.join(',') + '\n';
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'projection.csv'; a.click();
    }

    return { render, updateVal, exportCSV };
})();
