// ============================================
// Data Import & Source Tracking Module
// ============================================

const DataImport = (() => {
  // Source types
  const SOURCE_TYPES = {
    manual: { icon: '✏️', label: 'Manual Entry', color: '#10b981' },
    excel: { icon: '📊', label: 'Excel Import', color: '#34d399' },
    csv: { icon: '📄', label: 'CSV Import', color: '#6ee7b7' },
    api: { icon: '🔗', label: 'Connected Source', color: '#fbbf24' },
    estimate: { icon: '🔮', label: 'Estimate/Projection', color: '#059669' },
    benchmark: { icon: '📈', label: 'Industry Benchmark', color: '#f59e0b' },
  };

  // Track sources per data key
  let sources = {};

  function init() {
    loadSources();
  }

  /**
   * Set source for a data point
   */
  function setSource(key, type, detail = '') {
    sources[key] = {
      type: type,
      detail: detail,
      updatedAt: new Date().toISOString()
    };
    saveSources();
  }

  function getSource(key) {
    return sources[key] || { type: 'manual', detail: '', updatedAt: null };
  }

  function getSourceInfo(key) {
    const src = getSource(key);
    const typeInfo = SOURCE_TYPES[src.type] || SOURCE_TYPES.manual;
    return { ...typeInfo, ...src };
  }

  /**
   * Render source badge for a cell
   */
  function renderSourceBadge(key) {
    const info = getSourceInfo(key);
    return `<span class="source-badge" 
      style="background:${info.color}20;color:${info.color};border:1px solid ${info.color}30;"
      onclick="DataImport.editSource('${key}')"
      title="${info.label}${info.detail ? ': ' + info.detail : ''}">
      ${info.icon}
    </span>`;
  }

  /**
   * Show source editor popup
   */
  function editSource(key) {
    const current = getSource(key);
    const overlay = document.createElement('div');
    overlay.className = 'source-overlay';
    overlay.id = 'source-overlay';
    overlay.innerHTML = `
      <div class="source-modal">
        <div class="source-modal-header">
          <h3>📎 Data Source</h3>
          <button onclick="document.getElementById('source-overlay').remove()">✕</button>
        </div>
        <div class="source-modal-body">
          <label>Source Type</label>
          <div class="source-type-grid">
            ${Object.entries(SOURCE_TYPES).map(([k, v]) => `
              <button class="source-type-btn ${current.type === k ? 'active' : ''}" 
                data-type="${k}"
                onclick="DataImport.selectSourceType('${key}', '${k}', this)"
                style="${current.type === k ? `border-color:${v.color};background:${v.color}20;` : ''}">
                <span>${v.icon}</span>
                <span>${v.label}</span>
              </button>
            `).join('')}
          </div>
          <label style="margin-top:12px;">Details / Notes</label>
          <input type="text" class="source-detail-input" id="source-detail-input"
            value="${current.detail || ''}" 
            placeholder="e.g., Q4 Sales Report, Stripe Dashboard...">
          <button class="source-save-btn" onclick="DataImport.saveSourceEdit('${key}')">
            Save Source
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
  }

  function selectSourceType(key, type, btn) {
    // Update visual state
    btn.parentElement.querySelectorAll('.source-type-btn').forEach(b => {
      b.classList.remove('active');
      b.style.borderColor = '';
      b.style.background = '';
    });
    btn.classList.add('active');
    const info = SOURCE_TYPES[type];
    btn.style.borderColor = info.color;
    btn.style.background = `${info.color}20`;

    btn.dataset.selectedType = type;
  }

  function saveSourceEdit(key) {
    const overlay = document.getElementById('source-overlay');
    const activeBtn = overlay.querySelector('.source-type-btn.active');
    const detail = document.getElementById('source-detail-input').value;
    const type = activeBtn ? activeBtn.dataset.type : 'manual';

    setSource(key, type, detail);
    overlay.remove();

    // Re-render current template if income statement
    if (typeof IncomeStatementTemplate !== 'undefined') {
      IncomeStatementTemplate.render('content-main');
    }
  }

  /**
   * Import from CSV/Excel file
   */
  function showImportDialog(templateType) {
    const overlay = document.createElement('div');
    overlay.className = 'source-overlay';
    overlay.id = 'import-overlay';
    overlay.innerHTML = `
      <div class="source-modal" style="max-width:520px;">
        <div class="source-modal-header">
          <h3>📥 Import Data</h3>
          <button onclick="document.getElementById('import-overlay').remove()">✕</button>
        </div>
        <div class="source-modal-body">
          <div class="import-options">
            <div class="import-option" onclick="DataImport.triggerFileUpload('csv', '${templateType}')">
              <span class="import-option-icon">📄</span>
              <div>
                <strong>CSV File</strong>
                <p>Import from a .csv spreadsheet</p>
                <a href="deodorant_case_study.csv" download onclick="event.stopPropagation()" style="font-size:10px;color:var(--accent-primary);text-decoration:none;">⬇ Download Sample (Deodorant Case)</a>
              </div>
            </div>
            <div class="import-option" onclick="DataImport.triggerFileUpload('excel', '${templateType}')">
              <span class="import-option-icon">📊</span>
              <div>
                <strong>Excel File</strong>
                <p>Import from .xlsx or .xls</p>
              </div>
            </div>
            <div class="import-option" onclick="DataImport.pasteData('${templateType}')">
              <span class="import-option-icon">📋</span>
              <div>
                <strong>Paste from Clipboard</strong>
                <p>Copy-paste cells from any spreadsheet</p>
              </div>
            </div>
            <div class="import-option" style="opacity:0.5;">
              <span class="import-option-icon">🔗</span>
              <div>
                <strong>Connect Google Sheets</strong>
                <p>Coming soon — auto-sync with Google Sheets</p>
              </div>
            </div>
            <div class="import-option" style="opacity:0.5;">
              <span class="import-option-icon">💳</span>
              <div>
                <strong>Connect POS / Sales</strong>
                <p>Coming soon — connect Shopify, Stripe, etc.</p>
              </div>
            </div>
          </div>

          <input type="file" id="file-upload-input" style="display:none" 
            onchange="DataImport.handleFileUpload(event)">
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
  }

  let currentImportTemplate = '';
  let currentImportType = '';

  function triggerFileUpload(type, template) {
    currentImportType = type;
    currentImportTemplate = template;
    const input = document.getElementById('file-upload-input');
    input.accept = type === 'csv' ? '.csv' : '.xlsx,.xls';
    input.click();
  }

  function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    if (currentImportType === 'csv') {
      reader.onload = (e) => {
        const csv = e.target.result;
        const parsed = parseCSV(csv);
        applyImportedData(parsed, 'csv', file.name);
      };
      reader.readAsText(file);
    } else {
      // For Excel, we'll parse as CSV (simplified - in production use SheetJS)
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          const parsed = parseCSV(text);
          applyImportedData(parsed, 'excel', file.name);
        } catch (err) {
          alert('Excel parsing requires the SheetJS library for full support. Please export as CSV for now.');
        }
      };
      reader.readAsText(file);
    }
  }

  function parseCSV(text) {
    const lines = text.trim().split('\n');
    return lines.map(line => line.split(',').map(cell => cell.trim().replace(/"/g, '')));
  }

  function applyImportedData(rows, sourceType, sourceName) {
    // Attempt to match rows to income statement fields
    const fieldMap = {
      'revenue': 'revenue',
      'cogs': 'cogs',
      'cost of goods': 'cogs',
      'marketing': 'marketing',
      'admin': 'admin',
      'g&a': 'admin',
      'amortization': 'amortization',
      'depreciation': 'amortization',
    };

    let importCount = 0;

    // Check for "Deodorant Case Study" format (Units, Price, Cost)
    const header = rows[0].map(c => c.toLowerCase());
    const hasUnits = header.includes('units sold');
    const hasPrice = header.includes('price (thb)');
    const hasCost = header.includes('cost per unit (thb)');

    if (hasUnits && hasPrice && hasCost) {
      // Special handling for Unit-based import
      let totalRevenue = [];
      let totalCOGS = [];
      let marketing = [];
      let admin = [];
      let rnd = [];
      let other = [];

      // Indices
      const idxUnits = header.indexOf('units sold');
      const idxPrice = header.indexOf('price (thb)');
      const idxCost = header.indexOf('cost per unit (thb)');
      const idxMkt = header.indexOf('marketing spend');
      const idxAdm = header.indexOf('admin cost');
      const idxRnd = header.indexOf('r&d cost');

      rows.slice(1).forEach(row => {
        if (row.length < 3) return;
        const units = parseFloat(row[idxUnits]) || 0;
        const price = parseFloat(row[idxPrice]) || 0;
        const cost = parseFloat(row[idxCost]) || 0;

        totalRevenue.push(units * price);
        totalCOGS.push(units * cost);

        if (idxMkt > -1) marketing.push(parseFloat(row[idxMkt]) || 0);
        if (idxAdm > -1) admin.push(parseFloat(row[idxAdm]) || 0);
        if (idxRnd > -1) rnd.push(parseFloat(row[idxRnd]) || 0);
      });

      // Update BusinessData
      const is = BusinessData.getIncomeStatement();

      // Fill arrays (ensure 12 months)
      for (let i = 0; i < 12; i++) {
        if (totalRevenue[i] !== undefined) is.revenue[i] = totalRevenue[i];
        if (totalCOGS[i] !== undefined) is.cogs[i] = totalCOGS[i];
        if (marketing[i] !== undefined) is.marketing[i] = marketing[i];
        if (admin[i] !== undefined) is.admin[i] = admin[i];
        if (rnd[i] !== undefined) is.rnd[i] = rnd[i];
      }

      // Recalculate totals
      is.grossProfit = is.revenue.map((r, i) => r - is.cogs[i]);
      is.totalOpex = is.grossProfit.map((gp, i) => (is.marketing[i] || 0) + (is.admin[i] || 0) + (is.rnd[i] || 0));
      is.ebitda = is.grossProfit.map((gp, i) => gp - is.totalOpex[i]);
      is.netIncome = is.ebitda.map((e, i) => e - (is.amortization[i] || 0)); // Simple for now

      BusinessData.save();

      // Success
      IncomeStatementTemplate.render('content-main');
      alert(`✅ Imported Deodorant Case Study Data!\n\nCalculated Revenue: ${totalRevenue.reduce((a, b) => a + b, 0).toLocaleString()} THB\nCalculated COGS: ${totalCOGS.reduce((a, b) => a + b, 0).toLocaleString()} THB`);
      return;
    }

    rows.forEach(row => {
      if (row.length < 2) return;
      const label = row[0].toLowerCase();

      for (const [key, field] of Object.entries(fieldMap)) {
        if (label.includes(key)) {
          const values = row.slice(1, 6).map(v => parseFloat(v.replace(/[^0-9.-]/g, '')) || 0);
          // Set data on income statement
          if (typeof IncomeStatementTemplate !== 'undefined') {
            const data = IncomeStatementTemplate.getData();
            if (data[field]) {
              for (let i = 0; i < Math.min(values.length, 5); i++) {
                if (values[i] !== 0) {
                  data[field][i] = values[i];
                  setSource(`${field}-${i}`, sourceType, sourceName);
                  importCount++;
                }
              }
            }
          }
          break;
        }
      }
    });

    // Close dialog and re-render
    const overlay = document.getElementById('import-overlay');
    if (overlay) overlay.remove();

    if (importCount > 0) {
      IncomeStatementTemplate.render('content-main');
      if (typeof ChatBox !== 'undefined') {
        // Notification via chat
      }
      alert(`✅ Imported ${importCount} data points from ${sourceName}`);
    } else {
      alert('⚠️ Could not match any rows. Make sure your CSV has columns: Label, FY1, FY2, FY3, FY4, FY5');
    }
  }

  function pasteData(template) {
    const overlay = document.getElementById('import-overlay');
    if (overlay) overlay.remove();

    const pasteOverlay = document.createElement('div');
    pasteOverlay.className = 'source-overlay';
    pasteOverlay.id = 'paste-overlay';
    pasteOverlay.innerHTML = `
      <div class="source-modal" style="max-width:560px;">
        <div class="source-modal-header">
          <h3>📋 Paste Data</h3>
          <button onclick="document.getElementById('paste-overlay').remove()">✕</button>
        </div>
        <div class="source-modal-body">
          <p style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">
            Paste cells from Excel, Google Sheets, or any spreadsheet.<br>
            Format: Each row = <code>Label, FY1, FY2, FY3, FY4, FY5</code>
          </p>
          <textarea id="paste-area" class="paste-area" rows="8"
            placeholder="Revenue, 500000, 1200000, 3000000, 6000000, 12000000&#10;COGS, 150000, 360000, 750000, 1200000, 2400000&#10;Marketing, 200000, 350000, 600000, 800000, 1000000"></textarea>
          <button class="source-save-btn" onclick="DataImport.processPaste('${template}')">
            Import Pasted Data
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(pasteOverlay);
    pasteOverlay.addEventListener('click', (e) => {
      if (e.target === pasteOverlay) pasteOverlay.remove();
    });
  }

  function processPaste(template) {
    const text = document.getElementById('paste-area').value;
    if (!text.trim()) return;

    // Handle tab-separated (from Excel) or comma-separated
    const parsed = text.trim().split('\n').map(line => {
      if (line.includes('\t')) return line.split('\t').map(c => c.trim());
      return line.split(',').map(c => c.trim());
    });

    applyImportedData(parsed, 'excel', 'Pasted data');

    const overlay = document.getElementById('paste-overlay');
    if (overlay) overlay.remove();
  }

  function saveSources() {
    try {
      localStorage.setItem('aicfo-sources', JSON.stringify(sources));
    } catch (e) { /* ignore */ }
  }

  function loadSources() {
    try {
      const saved = localStorage.getItem('aicfo-sources');
      if (saved) sources = JSON.parse(saved);
    } catch (e) { /* ignore */ }
  }

  return {
    init, setSource, getSource, getSourceInfo, renderSourceBadge,
    editSource, selectSourceType, saveSourceEdit,
    showImportDialog, triggerFileUpload, handleFileUpload,
    pasteData, processPaste,
    parseCSV, applyImportedData // Exposed for testing/advanced use
  };
})();
