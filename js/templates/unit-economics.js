// ============================================
// Unit Economics Template
// ============================================

const UnitEconomicsTemplate = (() => {

  function formatN(n) {
    if (n === null || n === undefined) return '—';
    const prefix = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    if (abs >= 1e6) return prefix + '฿' + (abs / 1e6).toFixed(1) + 'M';
    if (abs >= 1e3) return prefix + '฿' + (abs / 1e3).toFixed(0) + 'K';
    return prefix + '฿' + abs.toLocaleString();
  }

  function ltvCacRatio(data) {
    return data.cac > 0 ? data.ltv / data.cac : 0;
  }

  function paybackMonths(data) {
    const monthlyMargin = data.arpu * (data.contributionMargin / 100);
    return monthlyMargin > 0 ? data.cac / monthlyMargin : Infinity;
  }

  function avgLifespan(data) {
    return data.churnRate > 0 ? 1 / (data.churnRate / 100) : Infinity;
  }

  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const data = BusinessData.unitEconomics;
    const ratio = ltvCacRatio(data);
    const payback = paybackMonths(data);
    const lifespan = avgLifespan(data);

    container.innerHTML = `
      <div class="content-header">
        <h1>📈 Unit Economics</h1>
        <p>Deep metrics on customer acquisition and retention</p>
      </div>

      ${ratio < 3 ? `
        <div class="alerts-panel">
          <div class="alert alert-warning">
            <span class="alert-icon">📉</span>
            <span>LTV:CAC ratio is ${ratio.toFixed(1)}x. Target 3x+ for sustainable growth.</span>
          </div>
        </div>
      ` : ''}

      <!-- Key Metric Cards -->
      <div class="cards-grid">
        <div class="card">
          <div class="card-label">LTV : CAC Ratio</div>
          <div class="card-value" style="color:${ratio >= 3 ? 'var(--green)' : ratio >= 1 ? 'var(--yellow)' : 'var(--red)'}">
            ${ratio.toFixed(1)}x
          </div>
          <span class="card-change ${ratio >= 3 ? 'positive' : ratio >= 1 ? 'neutral' : 'negative'}">
            ${ratio >= 3 ? 'Healthy' : ratio >= 1 ? 'Needs improvement' : 'Unsustainable'}
          </span>
          <div class="card-footer">Target: ≥ 3.0x</div>
        </div>

        <div class="card">
          <div class="card-label">Customer Acquisition Cost</div>
          <div class="card-value">${formatN(data.cac)}</div>
          <div class="card-footer">Per new customer</div>
        </div>

        <div class="card">
          <div class="card-label">Lifetime Value</div>
          <div class="card-value" style="color:var(--accent-secondary)">${formatN(data.ltv)}</div>
          <div class="card-footer">Average customer lifetime revenue</div>
        </div>
      </div>

      <div class="cards-grid">
        <div class="card">
          <div class="card-label">Payback Period</div>
          <div class="card-value">${payback === Infinity ? '∞' : payback.toFixed(1)} <span class="decimal">months</span></div>
          <span class="card-change ${payback <= 12 ? 'positive' : payback <= 18 ? 'neutral' : 'negative'}">
            ${payback <= 12 ? 'Good' : payback <= 18 ? 'Acceptable' : 'Too long'}
          </span>
        </div>

        <div class="card">
          <div class="card-label">Monthly Churn Rate</div>
          <div class="card-value" style="color:${data.churnRate <= 3 ? 'var(--green)' : data.churnRate <= 7 ? 'var(--yellow)' : 'var(--red)'}">
            ${data.churnRate}%
          </div>
          <div class="card-footer">Avg lifespan: ${lifespan === Infinity ? '∞' : lifespan.toFixed(0)} months</div>
        </div>

        <div class="card">
          <div class="card-label">Contribution Margin</div>
          <div class="card-value">${data.contributionMargin}%</div>
          <span class="card-change ${data.contributionMargin >= 60 ? 'positive' : 'neutral'}">
            ${data.contributionMargin >= 60 ? 'Healthy' : 'Below target'}
          </span>
        </div>
      </div>

      <!-- Gauges Section -->
      <div class="section-divider"><h2>Performance Metrics</h2></div>

      <div class="card mb-24">
        <div class="grid-3" style="gap:32px;">
          ${renderGauge('LTV:CAC', ratio, 5, ratio >= 3 ? '#34d399' : ratio >= 1 ? '#fbbf24' : '#f87171')}
          ${renderGauge('Payback (mo)', payback === Infinity ? 24 : payback, 24, payback <= 12 ? '#34d399' : '#fbbf24')}
          ${renderGauge('Retention', 100 - data.churnRate, 100, data.churnRate <= 3 ? '#34d399' : '#fbbf24')}
        </div>
      </div>

      <!-- Customer Metrics Table -->
      <div class="table-container">
        <div class="table-header">
          <h3>Customer Metrics</h3>
        </div>
        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>Value</th>
              <th>Benchmark</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${metricRow('CAC', formatN(data.cac), '< ฿2,000', data.cac < 2000)}
            ${metricRow('LTV', formatN(data.ltv), '> ฿6,000', data.ltv > 6000)}
            ${metricRow('LTV:CAC', ratio.toFixed(1) + 'x', '≥ 3.0x', ratio >= 3)}
            ${metricRow('ARPU', formatN(data.arpu) + '/mo', '> ฿500', data.arpu > 500)}
            ${metricRow('Churn', data.churnRate + '%', '< 5%', data.churnRate < 5)}
            ${metricRow('Payback', payback.toFixed(1) + ' months', '< 12 mo', payback < 12)}
            ${metricRow('Margin', data.contributionMargin + '%', '> 60%', data.contributionMargin > 60)}
            ${metricRow('Total Customers', data.totalCustomers.toLocaleString(), '—', true)}
            ${metricRow('New / Month', data.monthlyNewCustomers, '—', true)}
            ${metricRow('Churned / Month', data.monthlyChurned, '—', data.monthlyChurned < data.monthlyNewCustomers)}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderGauge(label, value, max, color) {
    const pct = Math.min(value / max * 100, 100);
    return `
      <div style="text-align:center;">
        <div style="position:relative;width:100px;height:100px;margin:0 auto;">
          <svg width="100" height="100" viewBox="0 0 100 100" style="transform:rotate(-90deg)">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(16, 185, 129, 0.1)" stroke-width="8" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="${color}" stroke-width="8"
              stroke-dasharray="${pct * 2.51} 251"
              stroke-linecap="round" />
          </svg>
          <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:18px;font-weight:700;color:${color}">
            ${typeof value === 'number' ? (value >= 100 ? value.toFixed(0) : value.toFixed(1)) : value}
          </div>
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:8px;">${label}</div>
      </div>
    `;
  }

  function metricRow(name, value, benchmark, isGood) {
    return `
      <tr>
        <td>${name}</td>
        <td>${value}</td>
        <td style="color:var(--text-muted)">${benchmark}</td>
        <td>
          <span style="color:${isGood ? 'var(--green)' : 'var(--red)'}">
            ${isGood ? '✓' : '✗'}
          </span>
        </td>
      </tr>
    `;
  }

  return { render };
})();
