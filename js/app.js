// ============================================
// App.js — Main Application Controller
// ============================================

const App = (() => {
    let currentTemplate = 'income-statement';
    let currentSection = null;

    async function init() {
        // Init logic - load saved data
        // Note: We removed the auto-clear so data persists. 
        // A 'Reset Demo' button will be added to the Sidebar for manual resets.
        const hasData = await BusinessData.load();

        if (!hasData || !BusinessData.hasProfile()) {
            // Show onboarding wizard
            Onboarding.init();
            return;
        }

        // Profile exists — boot dashboard
        boot();
    }

    function boot() {
        // Initialize sidebar
        SidebarModule.init();

        // Listen for navigation events from sidebar
        window.addEventListener('navigate', (e) => {
            const { template, section } = e.detail;
            navigateTo(template, section);
        });

        // Set initial page title
        updateTopBar('Income Statement', 'Monthly financial overview — linked to all sub-templates');

        // Render initial template
        renderTemplate('income-statement');

        // Animate in
        const content = document.getElementById('content-main');
        if (content) content.classList.add('animate-in');

        // Init chatbox
        ChatBox.init();
    }

    function navigateTo(template, section) {
        currentTemplate = template;
        currentSection = section;

        const content = document.getElementById('content-main');
        if (content) {
            content.style.opacity = '0';
            content.style.transform = 'translateY(8px)';

            setTimeout(() => {
                renderTemplate(template, section);
                content.style.opacity = '1';
                content.style.transform = 'translateY(0)';
            }, 150);
        }
    }

    function renderTemplate(template, section) {
        const containerId = 'content-main';

        // Handle marketing sub-channel templates
        if (template && template.startsWith('marketing-') && template !== 'marketing-detail') {
            const chKey = template.replace('marketing-', '');
            updateTopBar('Marketing — ' + (TemplateGenerator.CHANNEL_NAMES[chKey] || chKey), 'Channel detail — feeds into Marketing total');
            MarketingDetailTemplate.render(containerId, chKey);
            return;
        }

        switch (template) {
            case 'income-statement':
                updateTopBar('Income Statement', 'Monthly financial overview — linked to all sub-templates');
                IncomeStatementTemplate.render(containerId, section);
                break;
            case 'financial-projection':
                updateTopBar('Financial Projection', 'FY1–FY5 standalone projection');
                FinancialProjectionTemplate.render(containerId);
                break;
            case 'revenue-cogs':
                updateTopBar('Revenue & COGS', 'Revenue and cost of goods sold detail');
                RevenueCOGSTemplate.render(containerId);
                break;
            case 'marketing-detail':
                if (section) {
                    updateTopBar('Marketing — ' + (TemplateGenerator.CHANNEL_NAMES[section] || section), 'Channel detail — feeds into Marketing total');
                    MarketingDetailTemplate.render(containerId, section);
                } else {
                    updateTopBar('Marketing', 'All marketing channels breakdown');
                    MarketingDetailTemplate.render(containerId);
                }
                break;
            case 'admin-detail':
                updateTopBar('Admin & G&A', 'Administrative and general expenses');
                AdminDetailTemplate.render(containerId);
                break;
            case 'rnd-detail':
                updateTopBar('R&D', 'Research & development expenses');
                RnDDetailTemplate.render(containerId);
                break;
            case 'booth-customer':
                updateTopBar('Booth / Customer', 'Trade shows and direct customer costs');
                BoothCustomerTemplate.render(containerId);
                break;
            case 'amortization-detail':
                updateTopBar('Amortization', 'Depreciation & amortization schedule');
                AmortizationDetailTemplate.render(containerId);
                break;
            case 'cash-flow':
                updateTopBar('Cash Flow', 'Monthly cash flow breakdown and analysis');
                CashFlowTemplate.render(containerId);
                break;
            case 'runway':
                updateTopBar('Runway Analysis', 'Scenario-based runway planning');
                RunwayTemplate.render(containerId);
                break;
            case 'unit-economics':
                updateTopBar('Unit Economics', 'Customer acquisition and retention metrics');
                UnitEconomicsTemplate.render(containerId);
                break;
            case 'survival':
                updateTopBar('Survival Score™', 'Real-time startup health assessment');
                SurvivalEngine.renderDashboard(containerId, BusinessData.getSurvivalMetrics());
                break;
            default:
                document.getElementById(containerId).innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">📋</div>
                        <h3>Select a template</h3>
                        <p>Choose a template from the sidebar to get started.</p>
                    </div>
                `;
        }
    }

    function updateTopBar(title, subtitle) {
        const titleEl = document.getElementById('topbar-title');
        const subtitleEl = document.getElementById('topbar-subtitle');
        if (titleEl) titleEl.textContent = title;
        if (subtitleEl) subtitleEl.textContent = subtitle;
    }

    return { init, boot, navigateTo, updateTopBar };
})();

// Boot
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await EnvLoader.init();
    } catch (e) {
        console.warn('Environment variables could not be loaded from .env (Local access).');
    }

    SupabaseService.init(); // Initialize with loaded envs OR local storage
    DataImport.init();
    App.init();
});
