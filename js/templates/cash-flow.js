// ============================================
// Cash Flow Template — Monthly Breakdown
// ============================================

const CashFlowTemplate = (() => {
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function getDefaultData() {
        return {
            operating: {
                revenue: [80000, 85000, 92000, 100000, 105000, 115000, 120000, 130000, 140000, 150000, 160000, 175000],
                cogs: [24000, 25500, 27600, 30000, 31500, 34500, 36000, 39000, 42000, 45000, 48000, 52500],
                salaries: [40000, 40000, 40000, 45000, 45000, 45000, 50000, 50000, 50000, 55000, 55000, 55000],
                marketing: [15000, 18000, 20000, 22000, 20000, 25000, 22000, 28000, 25000, 30000, 28000, 32000],
                otherOpex: [5000, 5000, 6000, 6000, 6000, 7000, 7000, 7000, 8000, 8000, 8000, 9000],
            },
            investing: {
                equipment: [0, 0, -20000, 0, 0, 0, -15000, 0, 0, 0, 0, -25000],
                software: [-5000, 0, 0, -5000, 0, 0, -5000, 0, 0, -5000, 0, 0],
            },
            financing: {
                investment: [0, 0, 0, 0, 0, 500000, 0, 0, 0, 0, 0, 0],
                loanRepayment: [-10000, -10000, -10000, -10000, -10000, -10000, -10000, -10000, -10000, -10000, -10000, -10000],
            },
            openingBalance: 250000
        };
    }

    let data = getDefaultData();

    function netOperating() {
        return MONTHS.map((_, i) => {
            return data.operating.revenue[i]
                - data.operating.cogs[i]
                - data.operating.salaries[i]
                - data.operating.marketing[i]
                - data.operating.otherOpex[i];
        });
    }

    function netInvesting() {
        return MONTHS.map((_, i) => {
            return data.investing.equipment[i] + data.investing.software[i];
        });
    }

    function netFinancing() {
        return MONTHS.map((_, i) => {
            return data.financing.investment[i] + data.financing.loanRepayment[i];
        });
    }

    function netCashFlow() {
        const op = netOperating();
        const inv = netInvesting();
        const fin = netFinancing();
        return MONTHS.map((_, i) => op[i] + inv[i] + fin[i]);
    }

    function runningBalance() {
        const ncf = netCashFlow();
        const balances = [];
        let bal = data.openingBalance;
        for (let i = 0; i < 12; i++) {
            bal += ncf[i];
            balances.push(bal);
        }
        return balances;
    }

    function formatN(n) {
        if (n === 0) return '—';
        const prefix = n < 0 ? '-' : '';
        const abs = Math.abs(n);
        if (abs >= 1e6) return prefix + '฿' + (abs / 1e6).toFixed(1) + 'M';
        if (abs >= 1e3) return prefix + '฿' + (abs / 1e3).toFixed(0) + 'K';
        return prefix + '฿' + abs.toLocaleString();
    }

    function render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const ncf = netCashFlow();
        const bal = runningBalance();
        const totalNCF = ncf.reduce((a, b) => a + b, 0);

        container.innerHTML = `
      <div class="content-header">
        <h1>💰 Cash Flow Statement</h1>
        <p>Monthly cash flow breakdown with running balance</p>
      </div>

      <div class="cards-grid">
        <div class="card">
          <div class="card-label">Opening Balance</div>
          <div class="card-value">${formatN(data.openingBalance)}</div>
        </div>
        <div class="card">
          <div class="card-label">Net Cash Flow (Annual)</div>
          <div class="card-value" style="color:${totalNCF >= 0 ? 'var(--green)' : 'var(--red)'}">
            ${formatN(totalNCF)}
          </div>
          <span class="card-change ${totalNCF >= 0 ? 'positive' : 'negative'}">
            ${totalNCF >= 0 ? 'Cash positive' : 'Cash negative'}
          </span>
        </div>
        <div class="card">
          <div class="card-label">Closing Balance (Dec)</div>
          <div class="card-value" style="color:var(--accent-secondary)">${formatN(bal[11])}</div>
        </div>
      </div>

      <!-- Cash Flow Bar Chart -->
      <div class="card mb-24">
        <div class="card-label">Monthly Net Cash Flow</div>
        <div class="bar-chart" style="height:140px;">
          ${ncf.map((cf, i) => {
            const maxCF = Math.max(...ncf.map(Math.abs));
            const h = maxCF > 0 ? (Math.abs(cf) / maxCF * 80) : 0;
            const color = cf >= 0 ? 'var(--green)' : 'var(--red)';
            return `
              <div class="bar-col">
                <div class="bar-value" style="color:${color}">${formatN(cf)}</div>
                <div class="bar" style="height:${h}%;background:${color};"></div>
                <div class="bar-label">${MONTHS[i]}</div>
              </div>`;
        }).join('')}
        </div>
      </div>

      <!-- Cash Flow Table -->
      <div class="table-container">
        <div class="table-header">
          <h3>Cash Flow — Monthly Detail</h3>
        </div>
        <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th style="min-width:180px;">Item</th>
              ${MONTHS.map(m => `<th style="min-width:90px;">${m}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr class="row-category"><td colspan="${MONTHS.length + 1}">Operating Activities</td></tr>
            ${renderRow('Revenue', data.operating.revenue)}
            ${renderRow('COGS', data.operating.cogs, true)}
            ${renderRow('Salaries', data.operating.salaries, true)}
            ${renderRow('Marketing', data.operating.marketing, true)}
            ${renderRow('Other OpEx', data.operating.otherOpex, true)}
            ${renderComputedRow('Net Operating', netOperating())}

            <tr><td colspan="${MONTHS.length + 1}" style="height:8px;border:none;"></td></tr>

            <tr class="row-category"><td colspan="${MONTHS.length + 1}">Investing Activities</td></tr>
            ${renderRow('Equipment', data.investing.equipment)}
            ${renderRow('Software', data.investing.software)}
            ${renderComputedRow('Net Investing', netInvesting())}

            <tr><td colspan="${MONTHS.length + 1}" style="height:8px;border:none;"></td></tr>

            <tr class="row-category"><td colspan="${MONTHS.length + 1}">Financing Activities</td></tr>
            ${renderRow('Investment Received', data.financing.investment)}
            ${renderRow('Loan Repayment', data.financing.loanRepayment)}
            ${renderComputedRow('Net Financing', netFinancing())}

            <tr><td colspan="${MONTHS.length + 1}" style="height:8px;border:none;"></td></tr>

            ${renderComputedRow('Net Cash Flow', ncf, true)}
            ${renderComputedRow('Running Balance', bal, false, true)}
          </tbody>
        </table>
        </div>
      </div>
    `;
    }

    function renderRow(label, values, isExpense = false) {
        return `
      <tr class="row-sub">
        <td>${label}</td>
        ${values.map(v => {
            const display = isExpense && v > 0 ? -v : v;
            return `<td style="color:${display < 0 ? 'var(--red)' : 'var(--text-secondary)'}">${formatN(v)}</td>`;
        }).join('')}
      </tr>
    `;
    }

    function renderComputedRow(label, values, isTotal = false, isBalance = false) {
        const cls = isTotal ? 'row-total' : 'row-subtotal';
        return `
      <tr class="${cls}">
        <td>${label}</td>
        ${values.map(v => `
          <td style="color:${isBalance ? 'var(--accent-secondary)' : (v >= 0 ? 'var(--green)' : 'var(--red)')}">
            ${formatN(v)}
          </td>
        `).join('')}
      </tr>
    `;
    }

    return { render };
})();
