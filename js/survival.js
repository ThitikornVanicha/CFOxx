// ============================================
// Survival Score™ Engine
// Calculates startup health 0-100 based on 5 pillars
// ============================================

const SurvivalEngine = (() => {
  // Default weights for each pillar
  const WEIGHTS = {
    runway: 0.25,
    cashFlow: 0.20,
    unitEconomics: 0.20,
    growth: 0.20,
    burnEfficiency: 0.15
  };

  /**
   * Calculate overall Survival Score from business data
   * @param {Object} data - Business financial data
   * @returns {Object} { total, pillars, alerts, grade }
   */
  function calculate(data = {}) {
    const pillars = {
      runway: scoreRunway(data),
      cashFlow: scoreCashFlow(data),
      unitEconomics: scoreUnitEconomics(data),
      growth: scoreGrowth(data),
      burnEfficiency: scoreBurnEfficiency(data)
    };

    const total = Math.round(
      pillars.runway.score * WEIGHTS.runway +
      pillars.cashFlow.score * WEIGHTS.cashFlow +
      pillars.unitEconomics.score * WEIGHTS.unitEconomics +
      pillars.growth.score * WEIGHTS.growth +
      pillars.burnEfficiency.score * WEIGHTS.burnEfficiency
    );

    const alerts = generateAlerts(pillars, data);
    const grade = getGrade(total);

    return { total, pillars, alerts, grade };
  }

  function scoreRunway(data) {
    const months = data.runwayMonths || 0;
    let score;
    if (months >= 18) score = 100;
    else if (months >= 12) score = 80;
    else if (months >= 6) score = 50;
    else if (months >= 3) score = 25;
    else score = 5;
    return { score, value: months, label: `${months} months` };
  }

  function scoreCashFlow(data) {
    const netCash = data.netMonthlyCashFlow || 0;
    const revenue = data.monthlyRevenue || 1;
    const ratio = netCash / revenue;
    let score;
    if (ratio >= 0.1) score = 100;
    else if (ratio >= 0) score = 70;
    else if (ratio >= -0.2) score = 40;
    else score = 10;
    return { score, value: netCash, label: `฿${formatNum(netCash)}/mo` };
  }

  function scoreUnitEconomics(data) {
    const ltvCac = data.ltvCacRatio || 0;
    let score;
    if (ltvCac >= 3) score = 100;
    else if (ltvCac >= 2) score = 75;
    else if (ltvCac >= 1) score = 40;
    else score = 10;
    return { score, value: ltvCac, label: `${ltvCac.toFixed(1)}x LTV:CAC` };
  }

  function scoreGrowth(data) {
    const momGrowth = data.momGrowthRate || 0; // as decimal, e.g. 0.15 = 15%
    let score;
    if (momGrowth >= 0.20) score = 100;
    else if (momGrowth >= 0.10) score = 75;
    else if (momGrowth >= 0.05) score = 50;
    else if (momGrowth >= 0) score = 25;
    else score = 5;
    return { score, value: momGrowth, label: `${(momGrowth * 100).toFixed(1)}% MoM` };
  }

  function scoreBurnEfficiency(data) {
    const burnMultiple = data.burnMultiple || Infinity;
    let score;
    if (burnMultiple <= 1) score = 100;
    else if (burnMultiple <= 2) score = 75;
    else if (burnMultiple <= 3) score = 50;
    else if (burnMultiple <= 5) score = 25;
    else score = 5;
    return { score, value: burnMultiple, label: `${burnMultiple.toFixed(1)}x burn` };
  }

  function generateAlerts(pillars, data) {
    const alerts = [];

    if (pillars.runway.score <= 25) {
      alerts.push({
        type: 'danger',
        icon: '🚨',
        message: `Critical: Only ${data.runwayMonths || 0} months of runway remaining!`
      });
    } else if (pillars.runway.score <= 50) {
      alerts.push({
        type: 'warning',
        icon: '⚠️',
        message: `Warning: ${data.runwayMonths || 0} months of runway. Consider fundraising.`
      });
    }

    if (pillars.burnEfficiency.score <= 25) {
      alerts.push({
        type: 'danger',
        icon: '🔥',
        message: `High burn rate! Burn multiple is ${(data.burnMultiple || 0).toFixed(1)}x.`
      });
    }

    if (pillars.unitEconomics.score <= 40) {
      alerts.push({
        type: 'warning',
        icon: '📉',
        message: `Unit economics need improvement. LTV:CAC is ${(data.ltvCacRatio || 0).toFixed(1)}x (target: 3x+).`
      });
    }

    if (pillars.growth.score <= 25) {
      alerts.push({
        type: 'warning',
        icon: '📊',
        message: `Growth is stalling at ${((data.momGrowthRate || 0) * 100).toFixed(1)}% MoM.`
      });
    }

    return alerts;
  }

  function getGrade(score) {
    if (score >= 90) return { letter: 'A+', color: '#34d399', label: 'Thriving' };
    if (score >= 80) return { letter: 'A', color: '#34d399', label: 'Healthy' };
    if (score >= 70) return { letter: 'B+', color: '#34d399', label: 'Good' };
    if (score >= 60) return { letter: 'B', color: '#fbbf24', label: 'Fair' };
    if (score >= 50) return { letter: 'C+', color: '#fbbf24', label: 'Caution' };
    if (score >= 40) return { letter: 'C', color: '#fbbf24', label: 'At Risk' };
    if (score >= 30) return { letter: 'D', color: '#f87171', label: 'Struggling' };
    return { letter: 'F', color: '#f87171', label: 'Critical' };
  }

  function formatNum(n) {
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(0) + 'K';
    return n.toLocaleString();
  }

  /**
   * Render the Survival Score dashboard into a container
   */
  function renderDashboard(containerId, data) {
    const result = calculate(data);
    const container = document.getElementById(containerId);
    if (!container) return;

    const gradeColor = result.grade.color;

    container.innerHTML = `
      <div class="content-header" style="display:flex; justify-content:space-between; align-items:flex-end;">
        <div>
          <h1>❤️ Survival Score™</h1>
          <p>Real-time health assessment of your startup</p>
        </div>
        <div class="cash-badge" style="background:var(--bg-card); padding:8px 16px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
          <span style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Cash Position</span>
          <div style="font-size:18px; font-weight:700; color:var(--accent-secondary);">฿${formatNum(BusinessData.profile.cashOnHand || 0)}</div>
        </div>
      </div>

      <!-- Alerts -->
      <div class="alerts-panel" id="survival-alerts">
        ${result.alerts.length > 0 ? result.alerts.map(a => `
          <div class="alert alert-${a.type}">
            <span class="alert-icon">${a.icon}</span>
            <span>${a.message}</span>
            <button class="alert-dismiss" onclick="this.parentElement.remove()">✕</button>
          </div>
        `).join('') : `
          <div class="alert alert-success" style="background:rgba(16, 185, 129, 0.05); border-color:rgba(16, 185, 129, 0.1);">
            <span class="alert-icon">✅</span>
            <span>All systems stable. No critical financial alerts detected.</span>
          </div>
        `}
      </div>

      <div class="cards-grid">
        <!-- Main Score Card -->
        <div class="card survival-card">
          <div class="card-label">Overall Health Score</div>
          <div class="score-gauge">
            <svg width="140" height="140" viewBox="0 0 140 140">
              <defs>
                <linearGradient id="score-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:var(--accent-primary);stop-opacity:1" />
                  <stop offset="100%" style="stop-color:var(--accent-secondary);stop-opacity:1" />
                </linearGradient>
              </defs>
              <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(255, 255, 255, 0.03)" stroke-width="12" />
              <circle cx="70" cy="70" r="62" fill="none" stroke="${gradeColor}" stroke-width="12"
                stroke-dasharray="${(result.total / 100) * 390} 390"
                stroke-linecap="round" 
                style="filter: drop-shadow(0 0 8px ${gradeColor}40); transition: stroke-dasharray 1.5s cubic-bezier(0.34, 1.56, 0.64, 1);" />
            </svg>
            <div class="score-text">
              <span class="score-number" style="color:${gradeColor}; font-size:36px;">${result.total}</span>
              <span class="score-label">${result.grade.label}</span>
            </div>
          </div>
          <div class="pillars-list">
            ${renderPillarRow('Runway', result.pillars.runway)}
            ${renderPillarRow('Cash Flow', result.pillars.cashFlow)}
            ${renderPillarRow('Unit Economics', result.pillars.unitEconomics)}
            ${renderPillarRow('Growth', result.pillars.growth)}
            ${renderPillarRow('Burn Efficiency', result.pillars.burnEfficiency)}
          </div>
        </div>

        <!-- Scenario Simulator (New!) -->
        <div class="card" style="grid-column: span 2;">
          <div class="card-label">✨ Scenario Simulator (What-If)</div>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:20px;">Adjust your monthly metrics to see how it impact your overall survival score.</p>
          
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
            <div class="scenario-inputs">
              <div class="scenario-slider-group" style="margin-bottom:16px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <label style="font-size:12px;">Monthly Growth</label>
                  <span id="range-val-growth" style="font-size:12px; font-weight:600; color:var(--accent-secondary);">${(data.momGrowthRate * 100).toFixed(0)}%</span>
                </div>
                <input type="range" class="scenario-range" min="-20" max="100" value="${data.momGrowthRate * 100}" 
                  oninput="SurvivalEngine.updateScenario(this, 'growth')">
              </div>

              <div class="scenario-slider-group" style="margin-bottom:16px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <label style="font-size:12px;">LTV:CAC Ratio</label>
                  <span id="range-val-ltvcac" style="font-size:12px; font-weight:600; color:var(--accent-secondary);">${data.ltvCacRatio.toFixed(1)}x</span>
                </div>
                <input type="range" class="scenario-range" min="0" max="10" step="0.1" value="${data.ltvCacRatio}" 
                  oninput="SurvivalEngine.updateScenario(this, 'ltvcac')">
              </div>

              <div class="scenario-slider-group">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <label style="font-size:12px;">Monthly Burn (Reduction)</label>
                  <span id="range-val-burn" style="font-size:12px; font-weight:600; color:var(--accent-secondary);">0%</span>
                </div>
                <input type="range" class="scenario-range" min="0" max="80" value="0" 
                  oninput="SurvivalEngine.updateScenario(this, 'burn')">
              </div>
            </div>

            <div class="scenario-result" style="background:rgba(255,255,255,0.02); border-radius:var(--radius-lg); padding:20px; text-align:center;">
              <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">Projected Grade</div>
              <div id="projected-grade" style="font-size:64px; font-weight:800; color:${gradeColor}; line-height:1;">${result.grade.letter}</div>
              <div id="projected-label" style="font-size:14px; font-weight:600; color:var(--text-secondary); margin-top:8px;">${result.grade.label}</div>
              
              <div style="margin-top:20px; padding-top:16px; border-top:1px solid var(--border-color); display:flex; justify-content:center; gap:20px;">
                <div>
                  <div style="font-size:10px; color:var(--text-muted);">Score</div>
                  <div id="projected-score" style="font-size:24px; font-weight:700;">${result.total}</div>
                </div>
                <div>
                  <div style="font-size:10px; color:var(--text-muted);">Runway</div>
                  <div id="projected-runway" style="font-size:24px; font-weight:700;">${data.runwayMonths}m</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Cache current data for updates
    container.dataset.scenarioData = JSON.stringify(data);
  }

  function updateScenario(el, type) {
    const container = document.getElementById('content-main');
    const data = JSON.parse(container.dataset.scenarioData);
    const val = parseFloat(el.value);

    if (type === 'growth') {
      data.momGrowthRate = val / 100;
      document.getElementById('range-val-growth').textContent = val.toFixed(0) + '%';
    } else if (type === 'ltvcac') {
      data.ltvCacRatio = val;
      document.getElementById('range-val-ltvcac').textContent = val.toFixed(1) + 'x';
    } else if (type === 'burn') {
      const reduction = val / 100;
      // Recalc runway based on burn reduction
      const baseBurn = Math.abs(data.netMonthlyCashFlow);
      const newBurn = baseBurn * (1 - reduction);
      data.runwayMonths = newBurn > 0 ? Math.round(BusinessData.profile.cashOnHand / newBurn) : 99;
      // Also update burn multiple if possible
      if (data.monthlyRevenue > 0) data.burnMultiple = newBurn / data.monthlyRevenue;

      document.getElementById('range-val-burn').textContent = (reduction * 100).toFixed(0) + '%';
    }

    const result = calculate(data);
    const gradeEl = document.getElementById('projected-grade');
    const labelEl = document.getElementById('projected-label');
    const scoreEl = document.getElementById('projected-score');
    const runwayEl = document.getElementById('projected-runway');

    gradeEl.textContent = result.grade.letter;
    gradeEl.style.color = result.grade.color;
    labelEl.textContent = result.grade.label;
    scoreEl.textContent = result.total;
    runwayEl.textContent = data.runwayMonths + 'm';

    // Animate the main score color if it's visible (not strictly necessary but nice)
  }

  function renderPillarRow(name, pillar) {
    const color = getScoreColor(pillar.score);
    return `
      <div class="pillar-row">
        <span class="pillar-name">${name}</span>
        <div class="pillar-bar">
          <div class="pillar-bar-fill" style="width:${pillar.score}%;background:${color};"></div>
        </div>
        <span class="pillar-score" style="color:${color}">${pillar.score}</span>
      </div>
    `;
  }

  function getScoreColor(score) {
    if (score >= 70) return '#34d399';
    if (score >= 40) return '#fbbf24';
    return '#f87171';
  }

  return { calculate, renderDashboard, updateScenario };
})();
