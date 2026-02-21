// ============================================
// Marketing Detail Sub-Template
// Shows all marketing channels, feeds IS
// ============================================

const MarketingDetailTemplate = (() => {
    const M = BusinessData.MONTHS;

    function fmt(n) {
        if (!n && n !== 0) return '—';
        const p = n < 0 ? '-' : '';
        const a = Math.abs(n);
        if (a >= 1e6) return p + '฿' + (a / 1e6).toFixed(1) + 'M';
        if (a >= 1e3) return p + '฿' + (a / 1e3).toFixed(0) + 'K';
        return p + '฿' + a.toLocaleString();
    }

    function render(containerId, channelFilter) {
        const c = document.getElementById(containerId);
        if (!c) return;
        const mkt = BusinessData.marketing;
        const channels = mkt.channels;
        const chKeys = Object.keys(channels);

        // If channelFilter is specified, show only that channel
        if (channelFilter && channels[channelFilter]) {
            renderSingleChannel(c, channelFilter, channels[channelFilter]);
            return;
        }

        // Calculate totals
        const grandTotal = mkt.totalMonthly.reduce((a, b) => a + b, 0);

        c.innerHTML = `
        <div class="content-header">
            <h1>📢 Marketing</h1>
            <p>All marketing channels — feeds into Income Statement</p>
        </div>

        <div class="cards-grid">
            <div class="card">
                <div class="card-label">Total Marketing Spend</div>
                <div class="card-value">${fmt(grandTotal)}</div>
                <div class="card-footer">${chKeys.length} active channels</div>
            </div>
            ${chKeys.slice(0, 2).map(k => {
            const ch = channels[k];
            const total = ch.monthly.reduce((a, b) => a + b, 0);
            return `<div class="card">
                    <div class="card-label">${ch.label}</div>
                    <div class="card-value" style="font-size:24px;">${fmt(total)}</div>
                    <div class="card-footer">${grandTotal > 0 ? ((total / grandTotal) * 100).toFixed(0) : '0'}% of total</div>
                </div>`;
        }).join('')}
        </div>

        ${chKeys.length > 0 ? `
        <div class="card mb-24">
            <div class="card-label" style="margin-bottom:12px;">Channel Distribution</div>
            <div class="distribution-bar">
                ${chKeys.map((k, i) => {
            const ch = channels[k];
            const total = ch.monthly.reduce((a, b) => a + b, 0);
            const pct = grandTotal > 0 ? (total / grandTotal * 100) : 0;
            const colors = ['#10b981', '#34d399', '#059669', '#6ee7b7', '#065f46', '#10b981', '#34d399', '#059669'];
            return `<div class="dist-segment" style="width:${pct}%;background:${colors[i % colors.length]};" title="${ch.label}: ${pct.toFixed(1)}%"></div>`;
        }).join('')}
            </div>
            <div style="margin-top:12px;">
                ${chKeys.map((k, i) => {
            const ch = channels[k];
            const total = ch.monthly.reduce((a, b) => a + b, 0);
            const pct = grandTotal > 0 ? (total / grandTotal * 100) : 0;
            const colors = ['#10b981', '#34d399', '#059669', '#6ee7b7', '#065f46', '#10b981', '#34d399', '#059669'];
            return `<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-color);">
                        <div style="display:flex;align-items:center;gap:8px;">
                            <span style="width:8px;height:8px;border-radius:50%;background:${colors[i % colors.length]};"></span>
                            <span style="font-size:12px;font-weight:500;color:var(--text-secondary);">${ch.label}</span>
                            <span style="font-size:11px;color:var(--text-muted);">${pct.toFixed(0)}%</span>
                        </div>
                        <span style="font-size:13px;font-weight:600;color:var(--text-primary);">${fmt(total)}</span>
                    </div>`;
        }).join('')}
            </div>
        </div>` : ''}

        <div class="table-container">
            <div class="table-header">
                <h3>Monthly Marketing Spend by Channel</h3>
                <span class="linked-badge">🔗 Linked to Income Statement</span>
            </div>
            <div style="overflow-x:auto;">
            <table>
                <thead>
                    <tr>
                        <th style="min-width:160px;">Channel</th>
                        ${M.map(m => `<th style="min-width:85px;">${m}</th>`).join('')}
                        <th style="min-width:90px;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${chKeys.map(k => {
            const ch = channels[k];
            const total = ch.monthly.reduce((a, b) => a + b, 0);
            return `<tr class="row-sub">
                            <td>${ch.label}</td>
                            ${ch.monthly.map((v, i) => `<td>
                                <input type="text" value="${v.toLocaleString()}" data-channel="${k}" data-index="${i}"
                                    onchange="MarketingDetailTemplate.updateCell(this)" onfocus="this.select()"/>
                            </td>`).join('')}
                            <td style="font-weight:600;">${fmt(total)}</td>
                        </tr>`;
        }).join('')}
                    <tr class="row-total">
                        <td>Total Marketing</td>
                        ${mkt.totalMonthly.map(v => `<td>${fmt(v)}</td>`).join('')}
                        <td style="font-weight:700;">${fmt(grandTotal)}</td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>
        `;
    }

    function renderSingleChannel(c, key, ch) {
        const total = ch.monthly.reduce((a, b) => a + b, 0);
        const avg = total / 12;

        c.innerHTML = `
        <div class="content-header">
            <h1>📢 ${ch.label}</h1>
            <p>Monthly spend detail — feeds into Marketing total</p>
        </div>

        <div class="cards-grid">
            <div class="card">
                <div class="card-label">Annual Spend</div>
                <div class="card-value">${fmt(total)}</div>
            </div>
            <div class="card">
                <div class="card-label">Monthly Average</div>
                <div class="card-value" style="font-size:24px;">${fmt(avg)}</div>
            </div>
        </div>

        <div class="table-container">
            <div class="table-header">
                <h3>${ch.label} — Monthly Spend</h3>
                <span class="linked-badge">🔗 Linked to Marketing</span>
            </div>
            <div style="overflow-x:auto;">
            <table>
                <thead>
                    <tr>
                        <th style="min-width:140px;">Item</th>
                        ${M.map(m => `<th style="min-width:85px;">${m}</th>`).join('')}
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="row-sub">
                        <td>${ch.label}</td>
                        ${ch.monthly.map((v, i) => `<td>
                            <input type="text" value="${v.toLocaleString()}" data-channel="${key}" data-index="${i}"
                                onchange="MarketingDetailTemplate.updateCell(this)" onfocus="this.select()"/>
                        </td>`).join('')}
                        <td style="font-weight:600;">${fmt(total)}</td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>

        <div class="card">
            <div class="card-label" style="margin-bottom:8px;">Monthly Spend Trend</div>
            <div class="bar-chart" style="height:120px;">
                ${ch.monthly.map((v, i) => {
            const max = Math.max(...ch.monthly);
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
        const chKey = input.dataset.channel;
        const idx = parseInt(input.dataset.index);
        const num = parseFloat(input.value.replace(/[^0-9.-]/g, '')) || 0;
        const mkt = BusinessData.marketing;
        if (mkt.channels[chKey]) {
            mkt.channels[chKey].monthly[idx] = num;
            BusinessData.setMarketingChannel(chKey, mkt.channels[chKey]);
        }
        // Re-render current view
        render('content-main');
    }

    return { render, updateCell };
})();
