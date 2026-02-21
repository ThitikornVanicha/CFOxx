// ============================================
// Runway Template — Scenario Planning
// ============================================

const RunwayTemplate = (() => {
    let data = {
        currentCash: 1500000,
        monthlyBurn: 120000,
        monthlyRevenue: 85000,
        revenueGrowth: 10,  // % per month
        scenarios: {
            best: { burnReduction: 20, revenueBoost: 30 },
            base: { burnReduction: 0, revenueBoost: 0 },
            worst: { burnReduction: -15, revenueBoost: -20 },
        }
    };

    function calculateRunway(cash, burn, revenue, burnAdj, revAdj, months = 24) {
        const adjBurn = burn * (1 + burnAdj / 100);
        let bal = cash;
        let rev = revenue * (1 + revAdj / 100);
        let runwayMonths = 0;

        for (let i = 0; i < months; i++) {
            const net = rev - adjBurn;
            bal += net;
            if (bal <= 0) break;
            rev *= (1 + data.revenueGrowth / 100);
            runwayMonths = i + 1;
        }

        return runwayMonths >= months ? '24+' : runwayMonths;
    }

    function formatN(n) {
        if (typeof n === 'string') return n;
        const prefix = n < 0 ? '-' : '';
        const abs = Math.abs(n);
        if (abs >= 1e6) return prefix + '฿' + (abs / 1e6).toFixed(1) + 'M';
        if (abs >= 1e3) return prefix + '฿' + (abs / 1e3).toFixed(0) + 'K';
        return prefix + '฿' + abs.toLocaleString();
    }

    function render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const bestRunway = calculateRunway(data.currentCash, data.monthlyBurn, data.monthlyRevenue,
            -data.scenarios.best.burnReduction, data.scenarios.best.revenueBoost);
        const baseRunway = calculateRunway(data.currentCash, data.monthlyBurn, data.monthlyRevenue,
            data.scenarios.base.burnReduction, data.scenarios.base.revenueBoost);
        const worstRunway = calculateRunway(data.currentCash, data.monthlyBurn, data.monthlyRevenue,
            -data.scenarios.worst.burnReduction, data.scenarios.worst.revenueBoost);

        const netBurn = data.monthlyBurn - data.monthlyRevenue;

        container.innerHTML = `
      <div class="content-header">
        <h1>🛫 Runway Analysis</h1>
        <p>Scenario-based runway planning and projections</p>
      </div>

      ${netBurn > 0 && baseRunway !== '24+' && (typeof baseRunway === 'number' && baseRunway < 6) ? `
        <div class="alerts-panel">
          <div class="alert alert-danger">
            <span class="alert-icon">🚨</span>
            <span>Critical: Only ${baseRunway} months of runway remaining! Immediate action required.</span>
          </div>
        </div>
      ` : ''}

      <div class="cards-grid">
        <div class="card">
          <div class="card-label">Current Cash Position</div>
          <div class="card-value">${formatN(data.currentCash)}</div>
        </div>
        <div class="card">
          <div class="card-label">Monthly Burn</div>
          <div class="card-value" style="color:var(--red)">${formatN(data.monthlyBurn)}</div>
          <div class="card-footer">Net burn: ${formatN(netBurn)}/mo</div>
        </div>
        <div class="card">
          <div class="card-label">Monthly Revenue</div>
          <div class="card-value" style="color:var(--green)">${formatN(data.monthlyRevenue)}</div>
          <div class="card-footer">Growing ${data.revenueGrowth}% MoM</div>
        </div>
      </div>

      <!-- Scenario Cards -->
      <div class="section-divider"><h2>Scenario Analysis</h2></div>

      <div class="grid-3 mb-24">
        <!-- Best Case -->
        <div class="card" style="border-color:rgba(52,211,153,0.3);">
          <div class="card-label" style="color:var(--green);">🟢 Best Case</div>
          <div class="card-value" style="color:var(--green);font-size:40px;">${bestRunway} <span style="font-size:16px;font-weight:400;">months</span></div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
            ${data.scenarios.best.burnReduction}% burn reduction<br>
            +${data.scenarios.best.revenueBoost}% revenue boost
          </div>
        </div>

        <!-- Base Case -->
        <div class="card" style="border-color:rgba(251,191,36,0.3);">
          <div class="card-label" style="color:var(--yellow);">🟡 Base Case</div>
          <div class="card-value" style="color:var(--yellow);font-size:40px;">${baseRunway} <span style="font-size:16px;font-weight:400;">months</span></div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
            Current trajectory<br>
            No changes
          </div>
        </div>

        <!-- Worst Case -->
        <div class="card" style="border-color:rgba(248,113,113,0.3);">
          <div class="card-label" style="color:var(--red);">🔴 Worst Case</div>
          <div class="card-value" style="color:var(--red);font-size:40px;">${worstRunway} <span style="font-size:16px;font-weight:400;">months</span></div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
            +${Math.abs(data.scenarios.worst.burnReduction)}% burn increase<br>
            ${data.scenarios.worst.revenueBoost}% revenue decline
          </div>
        </div>
      </div>

      <!-- Sliders -->
      <div class="card mb-24">
        <div class="card-label" style="margin-bottom:16px;">Adjust Scenarios</div>

        <div class="scenario-group">
          <div class="scenario-label">
            <span>Current Cash</span>
            <span id="slider-cash-val">${formatN(data.currentCash)}</span>
          </div>
          <input type="range" min="100000" max="10000000" step="100000"
            value="${data.currentCash}"
            oninput="RunwayTemplate.updateSlider('currentCash', this.value)">
        </div>

        <div class="scenario-group">
          <div class="scenario-label">
            <span>Monthly Burn Rate</span>
            <span id="slider-burn-val">${formatN(data.monthlyBurn)}</span>
          </div>
          <input type="range" min="10000" max="1000000" step="10000"
            value="${data.monthlyBurn}"
            oninput="RunwayTemplate.updateSlider('monthlyBurn', this.value)">
        </div>

        <div class="scenario-group">
          <div class="scenario-label">
            <span>Monthly Revenue</span>
            <span id="slider-rev-val">${formatN(data.monthlyRevenue)}</span>
          </div>
          <input type="range" min="0" max="1000000" step="5000"
            value="${data.monthlyRevenue}"
            oninput="RunwayTemplate.updateSlider('monthlyRevenue', this.value)">
        </div>

        <div class="scenario-group">
          <div class="scenario-label">
            <span>Revenue Growth (% MoM)</span>
            <span id="slider-growth-val">${data.revenueGrowth}%</span>
          </div>
          <input type="range" min="0" max="50" step="1"
            value="${data.revenueGrowth}"
            oninput="RunwayTemplate.updateSlider('revenueGrowth', this.value)">
        </div>
      </div>

      <!-- Runway Timeline -->
      <div class="card">
        <div class="card-label" style="margin-bottom:12px;">Cash Projection (24 months)</div>
        <div class="bar-chart" style="height:160px;">
          ${generateProjectionBars()}
        </div>
      </div>
    `;
    }

    function generateProjectionBars() {
        const months = 24;
        let bal = data.currentCash;
        let rev = data.monthlyRevenue;
        const bars = [];

        for (let i = 0; i < months; i++) {
            const net = rev - data.monthlyBurn;
            bal += net;
            rev *= (1 + data.revenueGrowth / 100);
            bars.push(Math.max(bal, 0));
        }

        const maxBal = Math.max(...bars, data.currentCash);
        return bars.map((b, i) => {
            const h = maxBal > 0 ? (b / maxBal * 100) : 0;
            const color = b <= 0 ? 'var(--red)' : (b < data.currentCash * 0.3 ? 'var(--yellow)' : 'var(--accent-primary)');
            return `
        <div class="bar-col" style="flex:1;min-width:0;">
          ${i % 3 === 0 ? `<div class="bar-value" style="font-size:8px;">${formatN(b)}</div>` : ''}
          <div class="bar" style="height:${Math.max(h, 2)}%;background:${color};max-width:20px;"></div>
          ${i % 3 === 0 ? `<div class="bar-label" style="font-size:8px;">M${i + 1}</div>` : ''}
        </div>`;
        }).join('');
    }

    function formatN(n) {
        const prefix = n < 0 ? '-' : '';
        const abs = Math.abs(n);
        if (abs >= 1e6) return prefix + '฿' + (abs / 1e6).toFixed(1) + 'M';
        if (abs >= 1e3) return prefix + '฿' + (abs / 1e3).toFixed(0) + 'K';
        return prefix + '฿' + abs.toLocaleString();
    }

    function updateSlider(field, value) {
        data[field] = parseFloat(value);
        render('content-main');
    }

    return { render, updateSlider };
})();
