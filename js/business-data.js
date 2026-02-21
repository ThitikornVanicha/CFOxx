// ============================================
// BusinessData — Central Linked Data Store
// All sub-templates read/write here.
// Income Statement aggregates from sub-stores.
// ============================================

const BusinessData = (() => {
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Default empty 12-month array
    function emptyMonths(val = 0) { return new Array(12).fill(val); }

    // ---- Core Data Model ----
    let profile = {
        name: 'My Business',
        type: 'b2c',           // b2b | b2c | b2b2c
        description: '',
        product: '',
        channels: [],          // ['social_media', 'organic', 'paid_ads', ...]
        currency: '฿',
        cashOnHand: 500000,    // Default starting cash
        createdAt: null,
    };

    let revenue = {
        unitsSold: emptyMonths(0),
        unitPrice: 0,
        monthly: emptyMonths(0),
    };

    let cogs = {
        unitCost: 0,
        monthly: emptyMonths(0),
    };

    let marketing = {
        // Dynamic sub-channels, each { label, monthly: [...12] }
        channels: {},
        totalMonthly: emptyMonths(0),
    };

    let admin = {
        salaries: emptyMonths(0),
        office: emptyMonths(0),
        other: emptyMonths(0),
        totalMonthly: emptyMonths(0),
    };

    let rnd = {
        totalBudget: 0,
        monthly: emptyMonths(0),
    };

    let boothCustomer = {
        monthly: emptyMonths(0),
    };

    let amortization = {
        monthly: emptyMonths(0),
    };

    // Financial Projection — separate, one-time FY1–FY5
    let projection = {
        revenue: [0, 0, 0, 0, 0],
        cogs: [0, 0, 0, 0, 0],
        marketing: [0, 0, 0, 0, 0],
        admin: [0, 0, 0, 0, 0],
        rnd: [0, 0, 0, 0, 0],
        amortization: [0, 0, 0, 0, 0],
    };

    let unitEconomics = {
        cac: 150,
        ltv: 3600,
        arpu: 299,
        churnRate: 5,
        contributionMargin: 60,
        totalCustomers: 1000,
        monthlyNewCustomers: 100,
        monthlyChurned: 5,
    };

    // Sidebar tree structure (dynamic, set by template-generator)
    let sidebarTree = [];

    // ---- Computed (Linked Formulas) ----

    function getRevenueTotal() {
        return revenue.monthly.reduce((a, b) => a + b, 0);
    }

    function getCOGSTotal() {
        return cogs.monthly.reduce((a, b) => a + b, 0);
    }

    function getMarketingTotal() {
        recalcMarketingTotal();
        return marketing.totalMonthly.reduce((a, b) => a + b, 0);
    }

    function getAdminTotal() {
        recalcAdminTotal();
        return admin.totalMonthly.reduce((a, b) => a + b, 0);
    }

    function getRnDTotal() {
        return rnd.monthly.reduce((a, b) => a + b, 0);
    }

    function getBoothCustomerTotal() {
        return boothCustomer.monthly.reduce((a, b) => a + b, 0);
    }

    function getAmortizationTotal() {
        return amortization.monthly.reduce((a, b) => a + b, 0);
    }

    function recalcMarketingTotal() {
        marketing.totalMonthly = emptyMonths(0);
        for (const ch of Object.values(marketing.channels)) {
            for (let i = 0; i < 12; i++) {
                marketing.totalMonthly[i] += (ch.monthly[i] || 0);
            }
        }
    }

    function recalcAdminTotal() {
        for (let i = 0; i < 12; i++) {
            admin.totalMonthly[i] = (admin.salaries[i] || 0) + (admin.office[i] || 0) + (admin.other[i] || 0);
        }
    }

    // Get full Income Statement (aggregated from sub-templates)
    function getIncomeStatement() {
        recalcMarketingTotal();
        recalcAdminTotal();
        const is = {
            months: MONTHS,
            revenue: revenue.monthly,
            cogs: cogs.monthly,
            grossProfit: MONTHS.map((_, i) => revenue.monthly[i] - cogs.monthly[i]),
            marketing: marketing.totalMonthly,
            admin: admin.totalMonthly,
            rnd: rnd.monthly,
            boothCustomer: boothCustomer.monthly,
            amortization: amortization.monthly,
            totalOpex: MONTHS.map((_, i) =>
                marketing.totalMonthly[i] + admin.totalMonthly[i] + rnd.monthly[i] + boothCustomer.monthly[i]
            ),
            ebitda: MONTHS.map((_, i) => {
                const gp = revenue.monthly[i] - cogs.monthly[i];
                const opex = marketing.totalMonthly[i] + admin.totalMonthly[i] + rnd.monthly[i] + boothCustomer.monthly[i];
                return gp - opex;
            }),
            netIncome: MONTHS.map((_, i) => {
                const gp = revenue.monthly[i] - cogs.monthly[i];
                const opex = marketing.totalMonthly[i] + admin.totalMonthly[i] + rnd.monthly[i] + boothCustomer.monthly[i];
                return gp - opex - amortization.monthly[i];
            }),
        };
        return is;
    }

    /**
     * Get computed metrics for Survival Score
     */
    function getSurvivalMetrics() {
        const is = getIncomeStatement();
        const ue = unitEconomics;

        // Average burn (last 3 months or all available)
        const recentMonths = 3;
        const ebitda = is.ebitda.filter(v => v !== 0);
        const avgBurn = ebitda.length > 0
            ? Math.abs(ebitda.slice(-recentMonths).reduce((a, b) => a + b, 0) / Math.min(ebitda.length, recentMonths))
            : 0;

        const monthlyRevenue = is.revenue.slice(-1)[0] || 0;
        const prevMonthlyRevenue = is.revenue.slice(-2, -1)[0] || monthlyRevenue;

        return {
            runwayMonths: avgBurn > 0 ? Math.round(profile.cashOnHand / avgBurn) : 99,
            netMonthlyCashFlow: is.ebitda.slice(-1)[0] || 0,
            monthlyRevenue: monthlyRevenue,
            ltvCacRatio: ue.cac > 0 ? ue.ltv / ue.cac : 0,
            momGrowthRate: prevMonthlyRevenue > 0 ? (monthlyRevenue - prevMonthlyRevenue) / prevMonthlyRevenue : 0,
            burnMultiple: monthlyRevenue > 0 ? avgBurn / monthlyRevenue : (avgBurn > 0 ? 99 : 0)
        };
    }

    // Get projection data (separate from current)
    function getProjection() {
        const p = projection;
        return {
            labels: ['FY1', 'FY2', 'FY3', 'FY4', 'FY5'],
            revenue: p.revenue,
            cogs: p.cogs,
            grossProfit: p.revenue.map((r, i) => r - p.cogs[i]),
            marketing: p.marketing,
            admin: p.admin,
            rnd: p.rnd,
            totalOpex: p.marketing.map((m, i) => m + p.admin[i] + p.rnd[i]),
            amortization: p.amortization,
            ebitda: p.revenue.map((r, i) => {
                const gp = r - p.cogs[i];
                return gp - p.marketing[i] - p.admin[i] - p.rnd[i];
            }),
            netIncome: p.revenue.map((r, i) => {
                const gp = r - p.cogs[i];
                return gp - p.marketing[i] - p.admin[i] - p.rnd[i] - p.amortization[i];
            }),
        };
    }

    // ---- Persistence ----

    function save() {
        try {
            const data = {
                profile, revenue, cogs, marketing, admin, rnd,
                boothCustomer, amortization, projection, unitEconomics, sidebarTree,
                savedAt: Date.now()
            };
            const json = JSON.stringify(data);
            localStorage.setItem('aicfo-business', json);

            // Sync with Supabase
            if (typeof SupabaseService !== 'undefined' && SupabaseService.isConnected) {
                SupabaseService.saveTemplateState(profile.name || 'default', data);
                SupabaseService.syncFinancialData();
            }
        } catch (e) { console.warn('Save failed:', e); }
    }

    async function load() {
        try {
            // Priority 1: Supabase
            if (typeof SupabaseService !== 'undefined' && SupabaseService.isConnected) {
                const cloudData = await SupabaseService.loadLatestTemplate(profile.name || 'default');
                if (cloudData) {
                    applyData(cloudData);
                    return true;
                }
            }

            // Priority 2: LocalStorage
            const raw = localStorage.getItem('aicfo-business');
            if (!raw) return false;
            const d = JSON.parse(raw);
            applyData(d);
            return true;
        } catch (e) {
            console.warn('Load failed:', e);
            return false;
        }
    }

    function applyData(d) {
        if (d.profile) Object.assign(profile, d.profile);
        if (d.revenue) Object.assign(revenue, d.revenue);
        if (d.cogs) Object.assign(cogs, d.cogs);
        if (d.marketing) {
            marketing.channels = d.marketing.channels || {};
            marketing.totalMonthly = d.marketing.totalMonthly || emptyMonths(0);
        }
        if (d.admin) Object.assign(admin, d.admin);
        if (d.rnd) Object.assign(rnd, d.rnd);
        if (d.boothCustomer) Object.assign(boothCustomer, d.boothCustomer);
        if (d.amortization) Object.assign(amortization, d.amortization);
        if (d.projection) Object.assign(projection, d.projection);
        if (d.unitEconomics) Object.assign(unitEconomics, d.unitEconomics);
        if (d.sidebarTree) sidebarTree = d.sidebarTree;
    }

    function hasProfile() {
        return profile.createdAt !== null;
    }

    function clearAll() {
        localStorage.removeItem('aicfo-business');
        localStorage.removeItem('aicfo-chat');
        location.reload();
    }

    // ---- Setters ----

    function setProfile(p) { Object.assign(profile, p); profile.createdAt = Date.now(); save(); }
    function setRevenue(d) { Object.assign(revenue, d); save(); }
    function setCOGS(d) { Object.assign(cogs, d); save(); }
    function setMarketingChannel(key, data) { marketing.channels[key] = data; recalcMarketingTotal(); save(); }
    function setAdmin(d) { Object.assign(admin, d); recalcAdminTotal(); save(); }
    function setRnD(d) { Object.assign(rnd, d); save(); }
    function setBoothCustomer(d) { Object.assign(boothCustomer, d); save(); }
    function setAmortization(d) { Object.assign(amortization, d); save(); }
    function setProjection(d) { Object.assign(projection, d); save(); }
    function setUnitEconomics(d) { Object.assign(unitEconomics, d); save(); }
    function setSidebarTree(tree) { sidebarTree = tree; save(); }

    return {
        MONTHS, emptyMonths,
        // Data access
        get profile() { return profile; },
        get revenue() { return revenue; },
        get cogs() { return cogs; },
        get marketing() { return marketing; },
        get admin() { return admin; },
        get rnd() { return rnd; },
        get boothCustomer() { return boothCustomer; },
        get amortization() { return amortization; },
        get projection() { return projection; },
        get unitEconomics() { return unitEconomics; },
        get sidebarTree() { return sidebarTree; },
        // Computed
        getRevenueTotal, getCOGSTotal, getMarketingTotal,
        getAdminTotal, getRnDTotal, getBoothCustomerTotal,
        getAmortizationTotal, getIncomeStatement, getProjection, getSurvivalMetrics,
        // Persistence
        save, load, hasProfile, clearAll,
        // Setters
        setProfile, setRevenue, setCOGS, setMarketingChannel,
        setAdmin, setRnD, setBoothCustomer, setAmortization,
        setProjection, setUnitEconomics, setSidebarTree,
    };
})();
