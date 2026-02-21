// ============================================
// Fundraising / Cap Table Template
// ============================================

const FundraisingTemplate = (() => {
  let data = {
    shareholders: [
      { name: 'Founder 1', type: 'Founder', shares: 500000, color: '#059669' },
      { name: 'Founder 2', type: 'Founder', shares: 300000, color: '#10b981' },
      { name: 'Angel Investor', type: 'Investor', shares: 100000, color: '#34d399' },
      { name: 'ESOP Pool', type: 'ESOP', shares: 100000, color: '#6ee7b7' },
    ],
    rounds: [
      { name: 'Pre-Seed', preMoney: 5000000, investment: 1000000, date: '2025 Q1' },
    ],
    pendingRound: {
      name: 'Seed',
      preMoney: 15000000,
      investment: 3000000,
    }
  };

  function totalShares() {
    return data.shareholders.reduce((s, sh) => s + sh.shares, 0);
  }

  function formatN(n) {
    if (n >= 1e6) return '฿' + (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return '฿' + (n / 1e3).toFixed(0) + 'K';
    return '฿' + n.toLocaleString();
  }

  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const total = totalShares();
    const pending = data.pendingRound;
    const postMoney = pending.preMoney + pending.investment;
    const dilution = (pending.investment / postMoney * 100);
    const newInvestorShares = Math.round(total * (dilution / (100 - dilution)));
    const postTotal = total + newInvestorShares;

    container.innerHTML = `
      <div class="content-header">
        <h1>🤝 Fundraising & Cap Table</h1>
        <p>Ownership structure and round modeling</p>
      </div>

      <div class="cards-grid">
        <div class="card">
          <div class="card-label">Total Shares Outstanding</div>
          <div class="card-value">${total.toLocaleString()}</div>
          <div class="card-footer">${data.shareholders.length} shareholders</div>
        </div>
        <div class="card">
          <div class="card-label">Next Round: ${pending.name}</div>
          <div class="card-value" style="color:var(--accent-secondary)">${formatN(pending.investment)}</div>
          <div class="card-footer">Pre-money: ${formatN(pending.preMoney)}</div>
        </div>
        <div class="card">
          <div class="card-label">Post-Money Valuation</div>
          <div class="card-value" style="color:var(--green)">${formatN(postMoney)}</div>
          <div class="card-footer">Dilution: ${dilution.toFixed(1)}%</div>
        </div>
      </div>

      <div class="grid-2 mb-24">
        <!-- Current Cap Table -->
        <div class="card">
          <div class="card-label" style="margin-bottom:16px;">Current Cap Table</div>

          <!-- CSS Pie Chart -->
          <div style="width:180px;height:180px;border-radius:50%;margin:0 auto 16px;background:conic-gradient(${generateConicGradient(data.shareholders, total)});position:relative;">
            <div class="pie-center">
              <span class="pie-total">${total.toLocaleString()}</span>
              <span class="pie-label">Shares</span>
            </div>
          </div>

          <div class="legend" style="justify-content:center;">
            ${data.shareholders.map(sh => `
              <div class="legend-item">
                <div class="legend-dot" style="background:${sh.color}"></div>
                <span>${sh.name} (${(sh.shares / total * 100).toFixed(1)}%)</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Post-Round Cap Table -->
        <div class="card">
          <div class="card-label" style="margin-bottom:16px;">After ${pending.name} Round</div>

          <div style="width:180px;height:180px;border-radius:50%;margin:0 auto 16px;background:conic-gradient(${generatePostRoundGradient(data.shareholders, newInvestorShares, postTotal)});position:relative;">
            <div class="pie-center">
              <span class="pie-total">${postTotal.toLocaleString()}</span>
              <span class="pie-label">Shares</span>
            </div>
          </div>

          <div class="legend" style="justify-content:center;">
            ${data.shareholders.map(sh => `
              <div class="legend-item">
                <div class="legend-dot" style="background:${sh.color}"></div>
                <span>${sh.name} (${(sh.shares / postTotal * 100).toFixed(1)}%)</span>
              </div>
            `).join('')}
            <div class="legend-item">
              <div class="legend-dot" style="background:#60a5fa"></div>
              <span>${pending.name} Investor (${(newInvestorShares / postTotal * 100).toFixed(1)}%)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Cap Table Detail -->
      <div class="table-container">
        <div class="table-header">
          <h3>Cap Table Breakdown</h3>
        </div>
        <table>
          <thead>
            <tr>
              <th>Shareholder</th>
              <th>Type</th>
              <th>Shares</th>
              <th>Current %</th>
              <th>Post-${pending.name} %</th>
              <th>Dilution</th>
            </tr>
          </thead>
          <tbody>
            ${data.shareholders.map(sh => {
      const curPct = (sh.shares / total * 100);
      const postPct = (sh.shares / postTotal * 100);
      const dil = curPct - postPct;
      return `
                <tr>
                  <td>
                    <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${sh.color};margin-right:8px;"></span>
                    ${sh.name}
                  </td>
                  <td style="color:var(--text-muted)">${sh.type}</td>
                  <td>${sh.shares.toLocaleString()}</td>
                  <td>${curPct.toFixed(1)}%</td>
                  <td>${postPct.toFixed(1)}%</td>
                  <td style="color:var(--red)">-${dil.toFixed(1)}%</td>
                </tr>`;
    }).join('')}
            <tr class="row-total">
              <td>
                <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#60a5fa;margin-right:8px;"></span>
                ${pending.name} Investor
              </td>
              <td style="color:var(--text-muted)">Investor</td>
              <td>${newInvestorShares.toLocaleString()}</td>
              <td>—</td>
              <td>${(newInvestorShares / postTotal * 100).toFixed(1)}%</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Round History -->
      <div class="section-divider"><h2>Round History</h2></div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Round</th>
              <th>Date</th>
              <th>Pre-Money</th>
              <th>Investment</th>
              <th>Post-Money</th>
            </tr>
          </thead>
          <tbody>
            ${data.rounds.map(r => `
              <tr>
                <td>${r.name}</td>
                <td style="color:var(--text-muted)">${r.date}</td>
                <td>${formatN(r.preMoney)}</td>
                <td style="color:var(--green)">${formatN(r.investment)}</td>
                <td style="color:var(--accent-secondary)">${formatN(r.preMoney + r.investment)}</td>
              </tr>
            `).join('')}
            <tr class="row-subtotal" style="opacity:0.6;">
              <td>${pending.name} (Pending)</td>
              <td style="color:var(--text-muted)">TBD</td>
              <td>${formatN(pending.preMoney)}</td>
              <td style="color:var(--green)">${formatN(pending.investment)}</td>
              <td style="color:var(--accent-secondary)">${formatN(postMoney)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function generateConicGradient(shareholders, total) {
    let cumulative = 0;
    const stops = [];
    shareholders.forEach(sh => {
      const pct = sh.shares / total * 100;
      stops.push(`${sh.color} ${cumulative}% ${cumulative + pct}%`);
      cumulative += pct;
    });
    return stops.join(', ');
  }

  function generatePostRoundGradient(shareholders, newShares, postTotal) {
    let cumulative = 0;
    const stops = [];
    shareholders.forEach(sh => {
      const pct = sh.shares / postTotal * 100;
      stops.push(`${sh.color} ${cumulative}% ${cumulative + pct}%`);
      cumulative += pct;
    });
    const newPct = newShares / postTotal * 100;
    stops.push(`#60a5fa ${cumulative}% ${cumulative + newPct}%`);
    return stops.join(', ');
  }

  return { render };
})();
