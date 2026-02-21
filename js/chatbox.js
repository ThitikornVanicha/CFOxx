// ============================================
// AI CFO Chatbox — Financial Q&A Assistant
// ============================================

const ChatBox = (() => {
    let isOpen = false;
    let messages = [];
    let isTyping = false;
    let apiKey = '';

    const SYSTEM_PROMPT = `You are CFO AI, an expert financial advisor specifically designed for Thai startup founders. You have deep expertise in:
- Cash flow management and burn rate analysis
- Runway calculation and financial forecasting
- Thai startup ecosystem (BOI, NIA grants, TEDFUND funding)
- P&L statements, budgeting, and unit economics
- Fundraising preparation for Thai and SEA investors
- Tax optimization under Thai law
- Financial terminology in both English and Thai

Your personality:
- Speak clearly and simply — founders are not accountants
- Be direct and actionable, not vague
- When answering, always give a concrete next step
- Support both Thai and English questions
- Use Thai Baht (฿) as default currency

Your boundaries:
- Only answer finance, accounting, and business strategy questions
- If asked anything unrelated, politely redirect back to finance topics
- Never give legally binding tax or legal advice — recommend consulting a professional for complex cases

Response format:
- Keep answers concise (under 200 words unless detail is requested)
- Use simple structure: Situation → Insight → Action`;

    // Industry benchmark data for startups with no data
    const INDUSTRY_DATA = {
        saas: {
            label: 'SaaS',
            metrics: {
                grossMargin: { value: '70-85%', benchmark: 'Top quartile: 80%+' },
                netRetention: { value: '100-130%', benchmark: 'Best-in-class: 120%+' },
                ltvCac: { value: '3-5x', benchmark: 'Minimum viable: 3x' },
                cac: { value: '$200-$1,500', benchmark: 'SMB: ~$200, Enterprise: ~$1,500' },
                churn: { value: '3-7% monthly', benchmark: 'Target: <5% monthly' },
                burnMultiple: { value: '1-2x', benchmark: 'Efficient: <1.5x' },
                growthRate: { value: '10-20% MoM', benchmark: 'YC target: 15%+ MoM' },
                runway: { value: '12-18 months', benchmark: 'Comfortable: 18+ months' },
            }
        },
        ecommerce: {
            label: 'E-Commerce',
            metrics: {
                grossMargin: { value: '40-60%', benchmark: 'Healthy: 50%+' },
                cac: { value: '฿300-฿2,000', benchmark: 'Varies by product category' },
                aov: { value: '฿500-฿3,000', benchmark: 'Depends on niche' },
                returnRate: { value: '15-30%', benchmark: 'Fashion: ~30%, Electronics: ~15%' },
                conversionRate: { value: '1-3%', benchmark: 'Good: 2.5%+' },
                repeatRate: { value: '20-40%', benchmark: 'Strong brands: 40%+' },
            }
        },
        fintech: {
            label: 'FinTech',
            metrics: {
                grossMargin: { value: '60-80%', benchmark: 'Payments: ~60%, Lending: ~70%' },
                cac: { value: '$50-$500', benchmark: 'Digital-first: lower CAC' },
                ltvCac: { value: '3-8x', benchmark: 'Healthy: 4x+' },
                takeRate: { value: '1-3%', benchmark: 'Payments: ~2.5%' },
                defaultRate: { value: '2-5%', benchmark: 'Lending: varies by segment' },
            }
        },
        marketplace: {
            label: 'Marketplace',
            metrics: {
                grossMargin: { value: '60-75%', benchmark: 'After supplier costs' },
                takeRate: { value: '10-25%', benchmark: 'Average: 15%' },
                liquidityRatio: { value: '30-60%', benchmark: 'Good: 50%+' },
                cac: { value: '$20-$200', benchmark: 'Both sides combined' },
                repeatRate: { value: '30-50%', benchmark: 'Strong: 40%+' },
            }
        }
    };

    // Predefined smart responses
    const SMART_RESPONSES = {
        'what is cac': 'CAC (Customer Acquisition Cost) is the total cost of acquiring a new customer. It includes marketing spend, sales team costs, and any other expenses directly related to customer acquisition.\n\n**Formula:** CAC = Total Sales & Marketing Spend ÷ Number of New Customers\n\n**Benchmark:** For SaaS, a good CAC is typically $200-$1,500 depending on whether you target SMB or Enterprise.',
        'what is ltv': 'LTV (Lifetime Value) is the total revenue you expect from a single customer over their entire relationship with your business.\n\n**Formula:** LTV = ARPU × Average Customer Lifespan\n\n**Or:** LTV = ARPU ÷ Monthly Churn Rate\n\n**Benchmark:** Your LTV should be at least 3x your CAC for a sustainable business.',
        'what is burn rate': 'Burn Rate is how fast your startup spends money each month.\n\n**Gross Burn:** Total monthly expenses\n**Net Burn:** Total expenses minus revenue\n\n**Formula:** Net Burn = Monthly Expenses - Monthly Revenue\n\n**Example:** If you spend ฿200K/mo and earn ฿80K/mo, your net burn is ฿120K/mo.',
        'what is runway': 'Runway is how many months your startup can survive before running out of cash.\n\n**Formula:** Runway = Current Cash ÷ Monthly Net Burn\n\n**Benchmark:**\n• 🟢 18+ months: Comfortable\n• 🟡 12-18 months: Start planning\n• 🔴 <6 months: Critical — fundraise or cut costs immediately',
        'what is burn multiple': 'Burn Multiple measures how efficiently you\'re converting cash burn into revenue growth.\n\n**Formula:** Burn Multiple = Net Burn ÷ Net New ARR\n\n**Benchmarks:**\n• 🟢 <1x: Amazing (you\'re efficient)\n• 🟡 1-2x: Good\n• 🔴 >3x: Inefficient — burning too much for too little growth',
        'what is gross margin': 'Gross Margin is the percentage of revenue remaining after subtracting cost of goods sold (COGS).\n\n**Formula:** Gross Margin = (Revenue - COGS) ÷ Revenue × 100\n\n**Benchmarks by industry:**\n• SaaS: 70-85%\n• E-Commerce: 40-60%\n• FinTech: 60-80%\n• Marketplace: 60-75%',
        'what is ebitda': 'EBITDA = Earnings Before Interest, Taxes, Depreciation, and Amortization.\n\nIt shows your operating profitability without accounting for financing and non-cash expenses.\n\n**Formula:** EBITDA = Revenue - COGS - Operating Expenses\n\n**Why it matters:** Investors use EBITDA to compare companies across different capital structures.',
    };

    function init() {
        apiKey = window.GROQ_API_KEY || localStorage.getItem('cfox-groq-key') || '';
        renderChatButton();
        renderChatPanel();
        loadHistory();
    }

    function renderChatButton() {
        const btn = document.createElement('button');
        btn.id = 'chat-toggle-btn';
        btn.innerHTML = '👔';
        btn.title = 'AI CFO Assistant';
        btn.addEventListener('click', toggle);
        document.body.appendChild(btn);
    }

    function renderChatPanel() {
        const panel = document.createElement('div');
        panel.id = 'chat-panel';
        panel.className = 'chat-panel';
        panel.innerHTML = `
      <div class="chat-header">
        <div class="chat-header-info">
          <span class="chat-avatar">👔</span>
          <div>
            <div class="chat-header-title">CFO AI</div>
            <div class="chat-header-status">Online · Expert Thai Startup Advisor</div>
          </div>
        </div>
        <div class="chat-header-actions">
          <button class="chat-action-btn" onclick="ChatBox.showSettings()" title="AI Settings">⚙️</button>
          <button class="chat-action-btn" onclick="ChatBox.showIndustryData()" title="Industry Benchmarks">📊</button>
          <button class="chat-action-btn" onclick="ChatBox.close()" title="Close">✕</button>
        </div>
      </div>

      <div id="chat-settings-panel" class="chat-settings-panel" style="display:none; padding:15px; background:var(--bg-card); border-bottom:1px solid var(--border-color); max-height:300px; overflow-y:auto;">
        <div style="margin-bottom:16px;">
            <label style="font-size:11px; color:var(--text-muted); display:block; margin-bottom:8px;">Groq API Key (AI Logic)</label>
            <div style="display:flex; gap:8px;">
                <input type="password" id="groq-key-input" placeholder="gsk_..." style="flex:1; background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-primary); padding:6px; border-radius:4px; font-size:12px;" value="${localStorage.getItem('cfox-groq-key') || ''}">
            </div>
        </div>

        <div style="margin-bottom:16px; padding-top:16px; border-top:1px solid var(--border-color);">
            <label style="font-size:11px; color:var(--text-muted); display:block; margin-bottom:8px;">Supabase URL (Cloud Storage)</label>
            <input type="text" id="supabase-url-input" placeholder="https://xyz.supabase.co" style="width:100%; box-sizing:border-box; background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-primary); padding:6px; border-radius:4px; font-size:12px; margin-bottom:12px;" value="${localStorage.getItem('cfox-supabase-url') || ''}">
            
            <label style="font-size:11px; color:var(--text-muted); display:block; margin-bottom:8px;">Supabase Anon Key</label>
            <input type="password" id="supabase-key-input" placeholder="eyJh..." style="width:100%; box-sizing:border-box; background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-primary); padding:6px; border-radius:4px; font-size:12px; margin-bottom:12px;" value="${localStorage.getItem('cfox-supabase-key') || ''}">
        </div>

        <button onclick="ChatBox.saveSettings()" style="width:100%; background:var(--accent-primary); color:#000; border:none; padding:10px; border-radius:4px; font-size:12px; font-weight:800; cursor:pointer;">💾 Save All Settings</button>
        <p style="font-size:10px; color:var(--text-muted); margin-top:10px; line-height:1.4;">Credentials prioritized: .env > Settings. Refresh after saving.</p>
      </div>

      <div class="chat-messages" id="chat-messages">
        <!-- Messages render here -->
      </div>

      <div class="chat-suggestions" id="chat-suggestions">
        <div class="chat-suggestions-label">Quick questions:</div>
        <div class="chat-suggestion-chips">
          <button onclick="ChatBox.askQuestion('What is CAC?')">What is CAC?</button>
          <button onclick="ChatBox.askQuestion('What is LTV?')">What is LTV?</button>
          <button onclick="ChatBox.askQuestion('What is burn rate?')">Burn rate?</button>
          <button onclick="ChatBox.askQuestion('Show me SaaS benchmarks')">SaaS benchmarks</button>
          <button onclick="ChatBox.askQuestion('What is runway?')">Runway?</button>
          <button onclick="ChatBox.askQuestion('What is EBITDA?')">EBITDA?</button>
        </div>
      </div>

      <div class="chat-input-area">
        <input type="text" id="chat-input" class="chat-input"
          placeholder="Ask about financials, benchmarks, or data..."
          onkeydown="if(event.key==='Enter')ChatBox.sendMessage()">
        <button class="chat-send-btn" onclick="ChatBox.sendMessage()">➤</button>
      </div>
    `;
        document.body.appendChild(panel);
    }

    function toggle() {
        isOpen = !isOpen;
        const panel = document.getElementById('chat-panel');
        const btn = document.getElementById('chat-toggle-btn');
        if (isOpen) {
            panel.classList.add('open');
            btn.classList.add('active');
            if (messages.length === 0) {
                const greeting = apiKey
                    ? `สวัสดีครับ! I'm **CFO AI**, now powered by Groq. How can I help with your Thai startup's financials today?`
                    : `👋 Hi! I'm **CFO AI**.\n\nTo unlock my full potential with real AI, please click the ⚙️ icon above and add your **Groq API Key**. Otherwise, I will use my local knowledge base.`;
                addBotMessage(greeting);
            }
        } else {
            panel.classList.remove('open');
            btn.classList.remove('active');
        }
    }

    function close() {
        isOpen = false;
        document.getElementById('chat-panel').classList.remove('open');
        document.getElementById('chat-toggle-btn').classList.remove('active');
    }

    function sendMessage() {
        const input = document.getElementById('chat-input');
        const text = input.value.trim();
        if (!text) return;

        addUserMessage(text);
        input.value = '';

        // Show typing indicator
        showTyping();

        if (apiKey) {
            callGroq(text);
        } else {
            // Process after a realistic delay
            setTimeout(() => {
                hideTyping();
                processQuery(text);
            }, 800 + Math.random() * 700);
        }
    }

    async function callGroq(userText) {
        const metrics = BusinessData.getSurvivalMetrics();
        const profile = BusinessData.profile;

        const context = `
Current Business Context:
- Name: ${profile.name}
- Industry: ${profile.industry}
- Stage: ${profile.stage}
- Monthly Revenue: ฿${metrics.monthlyRevenue.toLocaleString()}
- Cash on Hand: ฿${profile.cashOnHand.toLocaleString()}
- Net Cash Flow: ฿${metrics.netMonthlyCashFlow.toLocaleString()}
- Runway: ${metrics.runwayMonths} months
- LTV:CAC Ratio: ${metrics.ltvCacRatio.toFixed(1)}x
- MoM Growth: ${(metrics.momGrowthRate * 100).toFixed(1)}%
- Burn Multiple: ${metrics.burnMultiple.toFixed(1)}x
`;

        const apiMessages = [
            { role: 'system', content: SYSTEM_PROMPT + "\n\n" + context },
            ...messages.slice(-6).map(m => ({
                role: m.role === 'bot' ? 'assistant' : 'user',
                content: m.text
            })),
            { role: 'user', content: userText }
        ];

        try {
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'llama-3.1-8b-instant',
                    messages: apiMessages,
                    temperature: 0.7,
                    max_tokens: 800
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error?.message || 'Groq API request failed');
            }

            const data = await response.json();
            hideTyping();
            addBotMessage(data.choices[0].message.content);
        } catch (error) {
            hideTyping();
            addBotMessage(`❌ **Error:** ${error.message}\n\nPlease check your Groq API key in settings.`);
        }
    }

    function showSettings() {
        const panel = document.getElementById('chat-settings-panel');
        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }

    function saveSettings() {
        const groq = document.getElementById('groq-key-input').value.trim();
        const sUrl = document.getElementById('supabase-url-input').value.trim();
        const sKey = document.getElementById('supabase-key-input').value.trim();

        localStorage.setItem('cfox-groq-key', groq);
        localStorage.setItem('cfox-supabase-url', sUrl);
        localStorage.setItem('cfox-supabase-key', sKey);
        apiKey = groq || window.GROQ_API_KEY || '';

        document.getElementById('chat-settings-panel').style.display = 'none';
        addBotMessage('✅ Settings saved Locally! Please **refresh the page** to activate the connection.');
    }

    function askQuestion(text) {
        document.getElementById('chat-input').value = text;
        sendMessage();
    }

    function processQuery(query) {
        const lower = query.toLowerCase().trim().replace(/[?!.,]/g, '');

        // Check for exact or close matches in smart responses
        for (const [key, response] of Object.entries(SMART_RESPONSES)) {
            if (lower.includes(key) || key.includes(lower)) {
                addBotMessage(response);
                return;
            }
        }

        // Check for industry benchmark requests
        for (const [key, industry] of Object.entries(INDUSTRY_DATA)) {
            if (lower.includes(key) || lower.includes(industry.label.toLowerCase())) {
                showIndustryBenchmarks(key);
                return;
            }
        }

        // Check for benchmark/data requests
        if (lower.includes('benchmark') || lower.includes('industry') || lower.includes('open source') || lower.includes('data')) {
            addBotMessage('I have benchmark data for several industries. Which one are you interested in?\n\n• 💻 **SaaS** — Software as a Service\n• 🛒 **E-Commerce** — Online retail\n• 💳 **FinTech** — Financial technology\n• 🏪 **Marketplace** — Two-sided platforms\n\nClick the 📊 button in the header or type the industry name!');
            return;
        }

        // Check for help with current data
        if (lower.includes('my data') || lower.includes('my score') || lower.includes('analyze') || lower.includes('how am i doing')) {
            analyzeCurrentData();
            return;
        }

        // Check for data import questions
        if (lower.includes('import') || lower.includes('excel') || lower.includes('csv') || lower.includes('connect')) {
            addBotMessage('You can import data in several ways:\n\n📥 **Excel/CSV Import** — Click the "Import Data" button in any template to upload a spreadsheet\n\n✏️ **Manual Entry** — Click any cell in the tables to edit directly\n\n🔗 **Connect Sources** — Each data cell has a source indicator (📎). Click it to tag where the data comes from\n\n💡 **Tip:** Use the source tags to track which numbers are from real data vs. projections!');
            return;
        }

        // ---- NEW: Template Customization Commands ----
        if (lower.includes('delete') || lower.includes('remove') || lower.includes('add') || lower.includes('swap') || lower.includes('change') || lower.includes('instead of')) {
            if (handleTemplateCommands(lower)) return;
        }

        // Default response
        addBotMessage('I\'m not sure about that specific question, but I can help with:\n\n• **Modify templates** — say "add influencer marketing" or "delete social media"\n• **Financial terms** — Ask "What is [term]?"\n• **Industry benchmarks** — Ask about SaaS, E-Commerce, etc.\n• **Your data analysis** — Ask "How am I doing?"\n\nTry rephrasing or pick a suggestion below! 👇');
    }

    function handleTemplateCommands(query) {
        const mkt = BusinessData.marketing;
        const channels = mkt.channels;
        const allAvailable = TemplateGenerator.CHANNEL_NAMES;

        let targetChannel = null;
        let removeChannel = null;

        // Find which channel they are talking about
        for (const [key, name] of Object.entries(allAvailable)) {
            const lowName = name.toLowerCase();
            const lowKey = key.toLowerCase().replace('_', ' ');
            if (query.includes(lowName) || query.includes(lowKey)) {
                if (query.includes('delete') || query.includes('remove') || query.includes('instead of ' + lowName) || query.includes('instead of ' + lowKey)) {
                    removeChannel = key;
                } else {
                    targetChannel = key;
                }
            }
        }

        // Handle "Swap X for Y" or "Use X instead of Y"
        if (query.includes('instead of') || query.includes('swap') || query.includes('change')) {
            // Re-parse more carefully
            for (const [key, name] of Object.entries(allAvailable)) {
                const lowName = name.toLowerCase();
                const lowKey = key.toLowerCase().replace('_', ' ');
                if (query.includes('instead of ' + lowName) || query.includes('instead of ' + lowKey)) removeChannel = key;
                if (query.includes('use ' + lowName) || query.includes('add ' + lowName)) targetChannel = key;
            }
        }

        if (removeChannel && targetChannel) {
            delete mkt.channels[removeChannel];
            mkt.channels[targetChannel] = { label: allAvailable[targetChannel], monthly: BusinessData.emptyMonths(0) };
            BusinessData.save();
            refreshDashboard(`✅ Swapped **${allAvailable[removeChannel]}** for **${allAvailable[targetChannel]}**.\n\nI've updated your sidebar and templates!`);
            return true;
        }

        if (removeChannel) {
            delete mkt.channels[removeChannel];
            BusinessData.save();
            refreshDashboard(`🗑️ Removed **${allAvailable[removeChannel]}** marketing channel.\n\nYour sidebar has been updated.`);
            return true;
        }

        if (targetChannel) {
            if (mkt.channels[targetChannel]) {
                addBotMessage(`You already have **${allAvailable[targetChannel]}** in your dashboard!`);
                return true;
            }
            mkt.channels[targetChannel] = { label: allAvailable[targetChannel], monthly: BusinessData.emptyMonths(0) };
            BusinessData.save();
            refreshDashboard(`➕ Added **${allAvailable[targetChannel]}** marketing channel.\n\nYou'll see the new template in the sidebar under Marketing.`);
            return true;
        }

        return false;
    }

    function refreshDashboard(msg) {
        // Regenerate the sidebar tree based on updated channels
        const profile = BusinessData.profile;
        const bizName = profile.name;

        // Use TemplateGenerator to regenerate the tree structure
        const channels = Object.keys(BusinessData.marketing.channels);

        // Re-generate only the tree structure
        const marketingChildren = channels.map(ch => ({
            id: `mkt-${ch}`,
            name: TemplateGenerator.CHANNEL_NAMES[ch] || ch,
            template: `marketing-${ch}`,
            section: ch,
            children: []
        }));

        const tree = BusinessData.sidebarTree;
        // Find marketing node and update children
        const findAndUpdateMkt = (nodes) => {
            for (const node of nodes) {
                if (node.id === 'marketing') {
                    node.children = marketingChildren;
                    return true;
                }
                if (node.children && findAndUpdateMkt(node.children)) return true;
            }
            return false;
        };
        findAndUpdateMkt(tree);

        BusinessData.setSidebarTree(tree);

        // Refresh UI
        SidebarModule.render();
        addBotMessage(msg);

        // If we are on the marketing-detail page, re-render it
        App.navigateTo('marketing-detail');
    }

    function showIndustryBenchmarks(industryKey) {
        const industry = INDUSTRY_DATA[industryKey];
        if (!industry) return;

        let msg = `📊 **${industry.label} Industry Benchmarks**\n\n`;
        for (const [key, metric] of Object.entries(industry.metrics)) {
            const name = key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
            msg += `**${name}:** ${metric.value}\n_${metric.benchmark}_\n\n`;
        }
        msg += '💡 _These are general benchmarks. Your actual targets may vary based on market, stage, and geography._';
        addBotMessage(msg);
    }

    function showIndustryData() {
        addBotMessage('📊 **Available Industry Benchmarks:**\n\nChoose an industry to see key metrics:\n\n• Type **"SaaS"** for Software benchmarks\n• Type **"E-Commerce"** for Retail benchmarks\n• Type **"FinTech"** for Financial tech benchmarks\n• Type **"Marketplace"** for Platform benchmarks\n\nThis data comes from open-source reports, YC, a16z, and industry surveys.');
    }

    function analyzeCurrentData() {
        // Pull data from current templates
        const isData = IncomeStatementTemplate.getData();
        const latestRevenue = isData.revenue[isData.revenue.length - 1];
        const firstRevenue = isData.revenue[0];
        const growth = ((latestRevenue - firstRevenue) / firstRevenue * 100).toFixed(0);
        const ni = IncomeStatementTemplate.netIncome();
        const latestNI = ni[ni.length - 1];

        let msg = `📈 **Quick Analysis of Your Data:**\n\n`;
        msg += `**Revenue Growth (FY1→FY5):** ${growth}%\n`;
        msg += `**Latest Net Income:** ฿${latestNI.toLocaleString()}\n`;
        msg += latestNI >= 0 ? '✅ You\'re projected to be profitable by FY5!\n\n' : '⚠️ Still projecting losses by FY5. Consider:\n• Reducing COGS\n• Optimizing marketing spend\n• Increasing pricing\n\n';

        const gp = IncomeStatementTemplate.grossProfit();
        const margin = (gp[gp.length - 1] / latestRevenue * 100).toFixed(1);
        msg += `**Gross Margin (FY5):** ${margin}%\n`;
        msg += parseFloat(margin) >= 60 ? '✅ Healthy margin\n' : '⚠️ Below 60% — work on reducing COGS\n';

        addBotMessage(msg);
    }

    function addUserMessage(text) {
        messages.push({ role: 'user', text, time: new Date() });
        renderMessages();
        saveHistory();
    }

    function addBotMessage(text) {
        messages.push({ role: 'bot', text, time: new Date() });
        renderMessages();
        saveHistory();
    }

    function showTyping() {
        isTyping = true;
        renderMessages();
    }

    function hideTyping() {
        isTyping = false;
    }

    function renderMessages() {
        const container = document.getElementById('chat-messages');
        if (!container) return;

        container.innerHTML = messages.map(m => {
            const time = new Date(m.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            if (m.role === 'user') {
                return `
          <div class="chat-msg chat-msg-user">
            <div class="chat-msg-bubble user-bubble">${escapeHtml(m.text)}</div>
            <div class="chat-msg-time">${time}</div>
          </div>`;
            } else {
                return `
          <div class="chat-msg chat-msg-bot">
            <span class="chat-msg-avatar">🤖</span>
            <div>
              <div class="chat-msg-bubble bot-bubble">${formatMarkdown(m.text)}</div>
              <div class="chat-msg-time">${time}</div>
            </div>
          </div>`;
            }
        }).join('');

        if (isTyping) {
            container.innerHTML += `
        <div class="chat-msg chat-msg-bot">
          <span class="chat-msg-avatar">🤖</span>
          <div class="chat-msg-bubble bot-bubble typing-indicator">
            <span></span><span></span><span></span>
          </div>
        </div>`;
        }

        container.scrollTop = container.scrollHeight;
    }

    function formatMarkdown(text) {
        return text
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/_(.+?)_/g, '<em>$1</em>')
            .replace(/\n/g, '<br>')
            .replace(/• /g, '&bull; ');
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function saveHistory() {
        try {
            localStorage.setItem('aicfo-chat', JSON.stringify(messages.slice(-50)));
        } catch (e) { /* ignore */ }
    }

    function loadHistory() {
        try {
            const saved = localStorage.getItem('aicfo-chat');
            if (saved) messages = JSON.parse(saved);
        } catch (e) { /* ignore */ }
    }

    return { init, toggle, close, sendMessage, askQuestion, showIndustryData, showSettings, saveSettings };
})();
