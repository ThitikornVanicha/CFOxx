// ============================================
// Income Statement Template — Linked to Sub-Templates
// Reads from BusinessData central store
// Shows monthly data aggregated from all sub-templates
// ============================================

const IncomeStatementTemplate = (() => {
    const M = BusinessData.MONTHS;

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

    function render(containerId, scrollToSection) {
        const c = document.getElementById(containerId);
        if (!c) return;

        const is = BusinessData.getIncomeStatement();
        const totalRev = is.revenue.reduce((a, b) => a + b, 0);
        const totalCogs = is.cogs.reduce((a, b) => a + b, 0);
        const totalGP = is.grossProfit.reduce((a, b) => a + b, 0);
        const totalMkt = is.marketing.reduce((a, b) => a + b, 0);
        const totalAdm = is.admin.reduce((a, b) => a + b, 0);
        const totalRnd = is.rnd.reduce((a, b) => a + b, 0);
        const totalBC = is.boothCustomer.reduce((a, b) => a + b, 0);
        const totalOpex = is.totalOpex.reduce((a, b) => a + b, 0);
        const totalEbitda = is.ebitda.reduce((a, b) => a + b, 0);
        const totalAmort = is.amortization.reduce((a, b) => a + b, 0);
        const totalNI = is.netIncome.reduce((a, b) => a + b, 0);
        const grossMargin = totalRev > 0 ? (totalGP / totalRev * 100) : 0;

        const revBig = fmtBig(totalRev);
        const niBig = fmtBig(Math.abs(totalNI));

        // Expense distribution
        const totalExp = totalCogs + totalMkt + totalAdm + totalRnd + totalBC + totalAmort;
        const dist = [
            { label: 'COGS', value: totalCogs, pct: totalExp > 0 ? (totalCogs / totalExp * 100) : 0, color: '#10b981' },
            { label: 'Marketing', value: totalMkt, pct: totalExp > 0 ? (totalMkt / totalExp * 100) : 0, color: '#34d399' },
            { label: 'Admin', value: totalAdm, pct: totalExp > 0 ? (totalAdm / totalExp * 100) : 0, color: '#059669' },
            { label: 'R&D', value: totalRnd, pct: totalExp > 0 ? (totalRnd / totalExp * 100) : 0, color: '#6ee7b7' },
            { label: 'Booth/Customer', value: totalBC, pct: totalExp > 0 ? (totalBC / totalExp * 100) : 0, color: '#f59e0b' },
            { label: 'Amortization', value: totalAmort, pct: totalExp > 0 ? (totalAmort / totalExp * 100) : 0, color: '#ef4444' },
        ].filter(d => d.value > 0);

        c.innerHTML = `
        <div class="content-header" style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
                <h1>📊 Income Statement (Overall)</h1>
                <p>Aggregated from all linked sub-templates (monthly data)</p>
            </div>
            <div style="display:flex;gap:8px;">
                <button class="top-bar-btn" onclick="DataImport.showImportDialog('income-statement')">📥 Import</button>
                <button class="top-bar-btn" onclick="IncomeStatementTemplate.exportCSV()">📤 Export CSV</button>
            </div>
        </div>

        <!-- Big Number Cards (Chainx Style) -->
        <div class="cards-grid" style="grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; margin-bottom: 32px;">
            
            <!-- Revenue Card -->
            <div class="card" style="position:relative; overflow:hidden; min-height:180px; display:flex; flex-direction:column; justify-content:space-between;">
                <div style="z-index:2;">
                    <div class="card-label">Annual Revenue</div>
                    <div class="card-value" style="font-size:32px;">${revBig.whole}<span class="decimal">${revBig.decimal}</span></div>
                    <span class="card-change ${totalRev > 0 ? 'positive' : 'neutral'}" style="background:rgba(255,255,255,0.1); padding:4px 8px; border-radius:12px;">
                        ${totalRev > 0 ? '↗' : '—'} Average: ${fmt(totalRev / 12)}/mo
                    </span>
                </div>
                
                <!-- SVG Area Chart Background -->
                <div style="position:absolute; bottom:0; left:0; right:0; height:80px; opacity:0.5; z-index:1;">
                    ${sparkline(is.revenue, 'var(--accent-primary)', true)}
                </div>
            </div>

            <!-- Net Income Card -->
            <div class="card" style="position:relative; overflow:hidden; min-height:180px; display:flex; flex-direction:column; justify-content:space-between;">
                <div style="z-index:2;">
                    <div style="display:flex; justify-content:space-between;">
                        <div class="card-label">Net Income</div>
                        <div style="text-align:right;">
                             <span style="font-size:24px; font-weight:700; color:${grossMargin >= 50 ? 'var(--green)' : 'var(--yellow)'}">${grossMargin.toFixed(0)}%</span>
                             <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase;">Margin</div>
                        </div>
                    </div>
                    <div class="card-value" style="font-size:32px; color:${totalNI >= 0 ? 'var(--green)' : 'var(--red)'}">
                        ${totalNI >= 0 ? '' : '−'}${niBig.whole}<span class="decimal">${niBig.decimal}</span>
                    </div>
                    <span class="card-change ${totalNI >= 0 ? 'positive' : 'negative'}" style="background:rgba(255,255,255,0.1); padding:4px 8px; border-radius:12px; display:inline-block;">
                        ${totalNI >= 0 ? '✅ Profitable' : '🔥 Burn Rate High'}
                    </span>
                </div>

                <!-- SVG Area Chart Background -->
                <div style="position:absolute; bottom:0; left:0; right:0; height:80px; z-index:1;">
                    ${sparkline(is.netIncome.map(Math.abs), totalNI >= 0 ? 'var(--green)' : 'var(--red)', true)}
                </div>
            </div>

            <!-- Expense Breakdown (Mini Bar Charts) -->
            <div class="card" style="min-height:180px;">
                <div class="card-label" style="margin-bottom:16px;">Total Expenses</div>
                <div style="display:flex; flex-direction:column; gap:12px;">
                    ${dist.slice(0, 3).map(d => `
                    <div>
                        <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
                            <span style="color:var(--text-secondary);">${d.label}</span>
                            <span style="font-weight:600;">${fmt(d.value)}</span>
                        </div>
                        <div style="width:100%; height:6px; background:var(--bg-input); border-radius:3px; overflow:hidden;">
                            <div style="width:${d.pct}%; height:100%; background:${d.color}; border-radius:3px;"></div>
                        </div>
                    </div>`).join('')}
                </div>
            </div>

        </div>

        <!-- Monthly Detail Table -->
        <div class="table-container" id="section-revenue">
            <div class="table-header">
                <h3>Income Statement — Monthly Detail</h3>
                <span style="font-size:11px;color:var(--accent-secondary);display:flex;align-items:center;gap:4px;">
                    🔗 Data linked from sub-templates
                </span>
            </div>
            <div style="overflow-x:auto;">
            <table>
                <thead>
                    <tr>
                        <th style="min-width:180px;">Line Item</th>
                        <th style="width:30px;">Link</th>
                        ${M.map(m => `<th style="min-width:85px;">${m}</th>`).join('')}
                        <th style="min-width:90px;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${linkedRow('Revenue', is.revenue, totalRev, 'revenue-cogs', 'row-category', 'revenue')}
                    ${linkedRow('COGS', is.cogs.map(v => -v), -totalCogs, 'revenue-cogs', 'row-sub', 'cogs')}
                    ${compRow('Gross Profit', is.grossProfit, totalGP, 'row-subtotal')}
                    ${pctRowArr('Gross Margin', is.revenue, is.grossProfit)}

                    <tr><td colspan="${M.length + 3}" style="height:8px;border:none;"></td></tr>

                    <tr class="row-category" id="section-marketing"><td colspan="${M.length + 3}">Operating Expenses</td></tr>
                    ${linkedRow('Marketing', is.marketing, totalMkt, 'marketing-detail', 'row-sub', 'marketing')}
                    ${linkedRow('Admin & G&A', is.admin, totalAdm, 'admin-detail', 'row-sub', 'admin')}
                    ${linkedRow('R&D', is.rnd, totalRnd, 'rnd-detail', 'row-sub', 'rnd')}
                    ${linkedRow('Booth / Customer', is.boothCustomer, totalBC, 'booth-customer', 'row-sub', 'boothCustomer')}
                    ${compRow('Total OpEx', is.totalOpex, totalOpex, 'row-subtotal')}

                    <tr><td colspan="${M.length + 3}" style="height:8px;border:none;"></td></tr>

                    ${compRow('EBITDA', is.ebitda, totalEbitda, 'row-subtotal')}
                    ${linkedRow('Amortization', is.amortization.map(v => -v), -totalAmort, 'amortization-detail', 'row-sub', 'amortization')}
                    ${compRow('Net Income', is.netIncome, totalNI, 'row-total')}
                </tbody>
            </table>
            </div>
        </div>
        `;

        if (scrollToSection) {
            setTimeout(() => {
                const el = document.getElementById(`section-${scrollToSection}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }

    function linkedRow(label, vals, total, linkTemplate, cls, internalKey) {
        return `<tr class="${cls}">
            <td>${label}</td>
            <td style="text-align:center;">
                <span class="link-icon" title="Open ${label} detail" onclick="App.navigateTo('${linkTemplate}')" style="cursor:pointer;">🔗</span>
            </td>
            ${vals.map((v, i) => `
                <td style="color:${v < 0 ? 'var(--red)' : 'var(--text-secondary)'}; position:relative;">
                    ${fmt(v)}
                    ${internalKey ? `<div style="position:absolute; top:2px; right:2px;">${DataImport.renderSourceBadge(`${internalKey}-${i}`)}</div>` : ''}
                </td>`).join('')}
            <td style="font-weight:600;color:${total < 0 ? 'var(--red)' : 'var(--text-primary)'}">${fmt(total)}</td>
        </tr>`;
    }

    function compRow(label, vals, total, cls) {
        return `<tr class="${cls}">
            <td>${label}</td>
            <td style="text-align:center;font-size:10px;color:var(--text-muted);">⚙️</td>
            ${vals.map(v => `<td style="color:${v >= 0 ? 'var(--green)' : 'var(--red)'}">${fmt(v)}</td>`).join('')}
            <td style="font-weight:700;color:${total >= 0 ? 'var(--green)' : 'var(--red)'}">${fmt(total)}</td>
        </tr>`;
    }

    function pctRowArr(label, revArr, gpArr) {
        return `<tr class="row-sub">
            <td>${label}</td>
            <td></td>
            ${revArr.map((r, i) => {
            const pct = r > 0 ? (gpArr[i] / r * 100) : 0;
            return `<td style="color:var(--text-muted)">${pct.toFixed(1)}%</td>`;
        }).join('')}
            <td style="color:var(--text-muted)">${revArr.reduce((a, b) => a + b, 0) > 0 ? ((gpArr.reduce((a, b) => a + b, 0) / revArr.reduce((a, b) => a + b, 0)) * 100).toFixed(1) : '0'}%</td>
        </tr>`;
    }

    function exportCSV() {
        const is = BusinessData.getIncomeStatement();
        let csv = 'Line Item,' + M.join(',') + ',Total\n';
        csv += 'Revenue,' + is.revenue.join(',') + ',' + is.revenue.reduce((a, b) => a + b, 0) + '\n';
        csv += 'COGS,' + is.cogs.join(',') + ',' + is.cogs.reduce((a, b) => a + b, 0) + '\n';
        csv += 'Gross Profit,' + is.grossProfit.join(',') + ',' + is.grossProfit.reduce((a, b) => a + b, 0) + '\n';
        csv += 'Marketing,' + is.marketing.join(',') + ',' + is.marketing.reduce((a, b) => a + b, 0) + '\n';
        csv += 'Admin,' + is.admin.join(',') + ',' + is.admin.reduce((a, b) => a + b, 0) + '\n';
        csv += 'R&D,' + is.rnd.join(',') + ',' + is.rnd.reduce((a, b) => a + b, 0) + '\n';
        csv += 'EBITDA,' + is.ebitda.join(',') + ',' + is.ebitda.reduce((a, b) => a + b, 0) + '\n';
        csv += 'Amortization,' + is.amortization.join(',') + ',' + is.amortization.reduce((a, b) => a + b, 0) + '\n';
        csv += 'Net Income,' + is.netIncome.join(',') + ',' + is.netIncome.reduce((a, b) => a + b, 0) + '\n';
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'income_statement.csv'; a.click();
    }

    // Legacy accessors for chatbox compatibility
    function getData() {
        const is = BusinessData.getIncomeStatement();
        return {
            revenue: [is.revenue.reduce((a, b) => a + b, 0)],
            cogs: [is.cogs.reduce((a, b) => a + b, 0)],
        };
    }
    function grossProfit() { return [BusinessData.getIncomeStatement().grossProfit.reduce((a, b) => a + b, 0)]; }
    function netIncome() { return [BusinessData.getIncomeStatement().netIncome.reduce((a, b) => a + b, 0)]; }

    // Helper to generate SVG sparkline
    function sparkline(data, color, fill = false) {
        if (!data || data.length === 0) return '';
        const width = 300;
        const height = 80;
        const max = Math.max(...data, 1);
        const min = Math.min(...data);
        const range = max - min || 1;

        // Points
        const points = data.map((d, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((d - min) / range * height);
            return `${x},${y}`;
        });

        const pathD = `M ${points.join(' L ')}`;

        if (fill) {
            const fillPath = `${pathD} L ${width},${height} L 0,${height} Z`;
            return `<svg width="100%" height="100%" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" style="overflow:visible;">
            <defs>
                <linearGradient id="grad-${color}" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="${color}" stop-opacity="0.2"/>
                    <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
                </linearGradient>
            </defs>
            <path d="${fillPath}" fill="url(#grad-${color})" stroke="none" />
            <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" />
        </svg>`;
        }

        return `<svg width="100%" height="100%" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" style="overflow:visible;">
        <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" />
    </svg>`;
    }

    return { render, exportCSV, getData, grossProfit, netIncome };
})();
