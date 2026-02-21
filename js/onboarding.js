// ============================================
// Onboarding Wizard — Chatbox-Style Setup
// Full-screen overlay on first visit
// ============================================

const Onboarding = (() => {
    let step = 0;
    let messages = [];
    let bizName = '';
    let bizDescription = '';
    let parsedResult = null;

    const STEPS = [
        {
            bot: "👋 Welcome to **AI CFO**!\n\nI'm your AI financial assistant. Let's set up your business dashboard.\n\nFirst, what's the **name** of your business?",
            field: 'name',
            placeholder: 'e.g. GlowUp Naturals, TechServe Co...',
        },
        {
            bot: "Great! Now tell me **everything about your business** in a few sentences. Include:\n\n• What you sell (product/service)\n• Business model (B2B, B2C, B2B2C)\n• Marketing channels (social media, organic, paid, etc.)\n• Any numbers you have (costs, pricing, units sold)\n\n**Example:** _\"I'm creating a B2C deodorant product. We market on social media and organic channels. R&D cost is 150,000 baht. We've sold 1,000 units, each costs 60 baht, and we sell for 299 baht.\"_",
            field: 'description',
            placeholder: 'Describe your business...',
        },
        {
            bot: null, // Dynamic — shows parsed results
            field: 'confirm',
        },
    ];

    function init() {
        if (BusinessData.hasProfile()) return false; // Skip if profile exists

        renderOverlay();
        showStep(0);
        return true; // Showed onboarding
    }

    function renderOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'onboarding-overlay';
        overlay.className = 'onboarding-overlay';
        overlay.innerHTML = `
        <div class="onboarding-container">
            <div class="onboarding-header">
                <div class="onboarding-logo">AI</div>
                <div>
                    <h2>AI CFO Setup</h2>
                    <span>Let's build your financial dashboard</span>
                </div>
            </div>

            <div class="onboarding-progress">
                <div class="progress-steps">
                    <div class="progress-step active" data-step="0">
                        <span class="step-num">1</span>
                        <span class="step-label">Name</span>
                    </div>
                    <div class="progress-line"></div>
                    <div class="progress-step" data-step="1">
                        <span class="step-num">2</span>
                        <span class="step-label">Describe</span>
                    </div>
                    <div class="progress-line"></div>
                    <div class="progress-step" data-step="2">
                        <span class="step-num">3</span>
                        <span class="step-label">Confirm</span>
                    </div>
                </div>
            </div>

            <div class="onboarding-chat" id="onboarding-chat">
                <!-- Messages render here -->
            </div>

            <div class="onboarding-input-area" id="onboarding-input-area">
                <input type="text" id="onboarding-input" class="onboarding-input"
                    placeholder="Type here..."
                    onkeydown="if(event.key==='Enter')Onboarding.submitInput()">
                <button class="onboarding-send" onclick="Onboarding.submitInput()">
                    <span>→</span>
                </button>
            </div>
        </div>
        `;
        document.body.appendChild(overlay);

        // Animate in
        requestAnimationFrame(() => {
            overlay.classList.add('visible');
        });
    }

    function showStep(s) {
        step = s;

        // Update progress indicators
        document.querySelectorAll('.progress-step').forEach((el, i) => {
            el.classList.toggle('active', i <= s);
            el.classList.toggle('done', i < s);
        });
        document.querySelectorAll('.progress-line').forEach((el, i) => {
            el.classList.toggle('active', i < s);
        });

        const stepData = STEPS[s];
        const input = document.getElementById('onboarding-input');
        const inputArea = document.getElementById('onboarding-input-area');

        if (s === 2) {
            // Confirm step — show parsed results
            showConfirmStep();
            return;
        }

        if (stepData.bot) {
            addBotMessage(stepData.bot);
        }

        if (input) {
            input.placeholder = stepData.placeholder || 'Type here...';
            input.value = '';
            input.focus();
        }

        if (inputArea) inputArea.style.display = 'flex';
    }

    function submitInput() {
        const input = document.getElementById('onboarding-input');
        const text = input.value.trim();
        if (!text) return;

        addUserMessage(text);
        input.value = '';

        if (step === 0) {
            bizName = text;
            setTimeout(() => showStep(1), 500);
        } else if (step === 1) {
            bizDescription = text;
            setTimeout(() => showStep(2), 500);
        }
    }

    function showConfirmStep() {
        // Parse the description
        parsedResult = TemplateGenerator.parseDescription(bizDescription);

        const inputArea = document.getElementById('onboarding-input-area');
        if (inputArea) inputArea.style.display = 'none';

        const typeLabels = { b2b: 'B2B (Business to Business)', b2c: 'B2C (Business to Consumer)', b2b2c: 'B2B2C (Platform)' };
        const channelNames = TemplateGenerator.CHANNEL_NAMES;

        let confirmMsg = `✅ Here's what I understood about **${bizName}**:\n\n`;
        confirmMsg += `**Business Type:** ${typeLabels[parsedResult.type] || parsedResult.type}\n`;
        if (parsedResult.product) confirmMsg += `**Product:** ${parsedResult.product}\n`;
        confirmMsg += `\n**Marketing Channels:**\n`;
        parsedResult.channels.forEach(ch => {
            confirmMsg += `• ${channelNames[ch] || ch}\n`;
        });

        const n = parsedResult.numbers;
        if (n.unitPrice || n.unitCost || n.unitsSold || n.rndCost) {
            confirmMsg += `\n**Extracted Numbers:**\n`;
            if (n.unitPrice) confirmMsg += `• Sell Price: ฿${n.unitPrice.toLocaleString()}\n`;
            if (n.unitCost) confirmMsg += `• Unit Cost: ฿${n.unitCost.toLocaleString()}\n`;
            if (n.unitsSold) confirmMsg += `• Units Sold: ${n.unitsSold.toLocaleString()}\n`;
            if (n.rndCost) confirmMsg += `• R&D Budget: ฿${n.rndCost.toLocaleString()}\n`;
            if (n.marketingBudget) confirmMsg += `• Marketing Budget: ฿${n.marketingBudget.toLocaleString()}\n`;
        }

        confirmMsg += `\n**Templates I'll create:**\n`;
        confirmMsg += `📊 Income Statement (Overall)\n`;
        confirmMsg += `  ├── 📈 Financial Projection (FY1–FY5)\n`;
        confirmMsg += `  ├── 💵 Revenue & COGS\n`;
        confirmMsg += `  ├── 📢 Marketing\n`;
        parsedResult.channels.forEach(ch => {
            confirmMsg += `  │     └── ${channelNames[ch] || ch}\n`;
        });
        confirmMsg += `  ├── 🏛️ Admin\n`;
        confirmMsg += `  ├── 🔬 R&D\n`;
        confirmMsg += `  ├── 🎪 Booth / Customer\n`;
        confirmMsg += `  └── 📉 Amortization\n`;
        confirmMsg += `💰 Cash Flow\n`;
        confirmMsg += `🛫 Runway\n`;
        confirmMsg += `📈 Unit Economics`;

        addBotMessage(confirmMsg);

        // Show confirm/redo buttons
        setTimeout(() => {
            const chat = document.getElementById('onboarding-chat');
            const btns = document.createElement('div');
            btns.className = 'onboarding-actions';
            btns.innerHTML = `
                <button class="onboarding-btn primary" onclick="Onboarding.confirm()">
                    ✓ Looks good — Create Dashboard
                </button>
                <button class="onboarding-btn secondary" onclick="Onboarding.redo()">
                    ← Start Over
                </button>
            `;
            chat.appendChild(btns);
            chat.scrollTop = chat.scrollHeight;
        }, 300);
    }

    function confirm() {
        // Generate everything
        TemplateGenerator.generate(bizDescription, bizName);

        // Animate out
        const overlay = document.getElementById('onboarding-overlay');
        overlay.classList.add('closing');

        setTimeout(() => {
            overlay.remove();
            // Boot the main app
            App.boot();
        }, 500);
    }

    function redo() {
        step = 0;
        messages = [];
        bizName = '';
        bizDescription = '';
        parsedResult = null;
        const chat = document.getElementById('onboarding-chat');
        if (chat) chat.innerHTML = '';
        const inputArea = document.getElementById('onboarding-input-area');
        if (inputArea) inputArea.style.display = 'flex';
        showStep(0);
    }

    function addBotMessage(text) {
        messages.push({ role: 'bot', text });
        const chat = document.getElementById('onboarding-chat');
        if (!chat) return;

        const msgEl = document.createElement('div');
        msgEl.className = 'ob-msg ob-msg-bot animate-msg';
        msgEl.innerHTML = `
            <span class="ob-avatar">🤖</span>
            <div class="ob-bubble bot-bubble">${formatMd(text)}</div>
        `;
        chat.appendChild(msgEl);
        chat.scrollTop = chat.scrollHeight;
    }

    function addUserMessage(text) {
        messages.push({ role: 'user', text });
        const chat = document.getElementById('onboarding-chat');
        if (!chat) return;

        const msgEl = document.createElement('div');
        msgEl.className = 'ob-msg ob-msg-user animate-msg';
        msgEl.innerHTML = `
            <div class="ob-bubble user-bubble">${escapeHtml(text)}</div>
        `;
        chat.appendChild(msgEl);
        chat.scrollTop = chat.scrollHeight;
    }

    function formatMd(text) {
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

    return { init, submitInput, confirm, redo };
})();
