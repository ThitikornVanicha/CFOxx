// ============================================
// Template Generator — Business-Aware
// Parses business description → generates
// sidebar structure + default data
// ============================================

const TemplateGenerator = (() => {

    // Keyword maps for business type detection
    const TYPE_KEYWORDS = {
        b2b: ['b2b', 'business to business', 'enterprise', 'corporate', 'wholesale', 'saas'],
        b2c: ['b2c', 'business to consumer', 'consumer', 'retail', 'customer', 'product', 'deodorant', 'cosmetic', 'food', 'drink', 'clothing', 'fashion'],
        b2b2c: ['b2b2c', 'platform', 'marketplace', 'reseller'],
    };

    // Marketing channel detection
    const CHANNEL_KEYWORDS = {
        social_media: ['social media', 'social', 'facebook', 'instagram', 'tiktok', 'line', 'twitter', 'x.com'],
        organic_reach: ['organic', 'seo', 'content marketing', 'blog', 'word of mouth'],
        paid_ads: ['paid ads', 'google ads', 'paid', 'ppc', 'advertising', 'ad spend', 'facebook ads'],
        influencer: ['influencer', 'kol', 'ambassador'],
        events: ['event', 'booth', 'trade show', 'exhibition', 'popup', 'pop-up'],
        email: ['email', 'newsletter', 'email marketing', 'edm'],
        affiliate: ['affiliate', 'referral', 'partner'],
        offline: ['offline', 'flyer', 'billboard', 'print', 'tv', 'radio'],
    };

    // Channel display names
    const CHANNEL_NAMES = {
        social_media: 'Social Media',
        organic_reach: 'Organic Reach',
        paid_ads: 'Paid Advertising',
        influencer: 'Influencer / KOL',
        events: 'Events & Booths',
        email: 'Email Marketing',
        affiliate: 'Affiliate / Referral',
        offline: 'Offline Marketing',
    };

    // ---- Parse business description ----
    function parseDescription(text) {
        const lower = text.toLowerCase();

        // Detect business type
        let type = 'b2c'; // default
        for (const [t, keywords] of Object.entries(TYPE_KEYWORDS)) {
            for (const kw of keywords) {
                if (lower.includes(kw)) { type = t; break; }
            }
        }

        // Detect marketing channels
        const channels = [];
        for (const [ch, keywords] of Object.entries(CHANNEL_KEYWORDS)) {
            for (const kw of keywords) {
                if (lower.includes(kw)) { channels.push(ch); break; }
            }
        }
        // Default channels if none detected
        if (channels.length === 0) {
            channels.push('social_media', 'organic_reach');
        }

        // Extract numbers for costs/revenue
        const numbers = extractNumbers(text);

        // Extract product name (simple heuristic)
        const product = extractProduct(text);

        return { type, channels, numbers, product };
    }

    function extractNumbers(text) {
        const result = { unitPrice: 0, unitCost: 0, unitsSold: 0, rndCost: 0, marketingBudget: 0 };
        const lower = text.toLowerCase();

        // Match patterns like "sell for 299 baht", "cost 60 baht", "sold 1000 units"
        // Also handle "299 baht each", "1000 units sold"

        // Sell price
        let m = lower.match(/(?:sell(?:ing|s)?\s+(?:for|at|price)?|price\s*(?:is|of|:)?)\s*(?:฿|baht)?\s*([\d,]+)/);
        if (m) result.unitPrice = parseNum(m[1]);
        m = lower.match(/([\d,]+)\s*(?:baht|฿)?\s*(?:each|per\s+unit)?\s*(?:selling|price|sell)/);
        if (m && !result.unitPrice) result.unitPrice = parseNum(m[1]);

        // Unit cost
        m = lower.match(/(?:cost|cogs|unit cost)\s*(?:is|of|:)?\s*(?:฿|baht)?\s*([\d,]+)/);
        if (m) result.unitCost = parseNum(m[1]);
        m = lower.match(/([\d,]+)\s*(?:baht|฿)?\s*(?:each|per\s+unit)?\s*(?:cost|cogs)/);
        if (m && !result.unitCost) result.unitCost = parseNum(m[1]);

        // Units sold
        m = lower.match(/(?:sold|sales|volume)\s*(?:is|of|:)?\s*([\d,]+)/);
        if (m) result.unitsSold = parseNum(m[1]);
        m = lower.match(/([\d,]+)\s*(?:units?|products?|pcs?|pieces?|sold|sales)/);
        if (m && !result.unitsSold) result.unitsSold = parseNum(m[1]);

        // R&D cost
        m = lower.match(/(?:r\s*&?\s*d|research)\s*(?:cost|budget|spend|expense)?\s*(?:is|of|:)?\s*(?:฿|baht)?\s*([\d,]+)/);
        if (m) result.rndCost = parseNum(m[1]);
        m = lower.match(/([\d,]+)\s*(?:baht|฿)?\s*(?:toward|for|is)?\s*r\s*&?\s*d/);
        if (m && !result.rndCost) result.rndCost = parseNum(m[1]);

        // Marketing budget
        m = lower.match(/marketing\s*(?:cost|budget|spend)?\s*(?:is|of|:)?\s*(?:฿|baht)?\s*([\d,]+)/);
        if (m) result.marketingBudget = parseNum(m[1]);
        m = lower.match(/([\d,]+)\s*(?:baht|฿)?\s*(?:for|is)?\s*marketing/);
        if (m && !result.marketingBudget) result.marketingBudget = parseNum(m[1]);

        return result;
    }

    function extractProduct(text) {
        const lower = text.toLowerCase();
        // Try to find product mentions
        const patterns = [
            /(?:selling|sell|product is|making|creating|building)\s+(?:a\s+)?(.+?)(?:\.|,|$| we| it| each)/i,
            /(?:product|service)(?:\s+is)?\s*:?\s*(.+?)(?:\.|,|$| we| it)/i,
        ];
        for (const p of patterns) {
            const m = text.match(p);
            if (m) return m[1].trim().substring(0, 50);
        }
        return '';
    }

    function parseNum(s) {
        return parseInt(s.replace(/,/g, ''), 10) || 0;
    }

    // ---- Generate sidebar tree ----
    function generateSidebarTree(parsed) {
        const channels = parsed.channels;

        // Marketing sub-items
        const marketingChildren = channels.map(ch => ({
            id: `mkt-${ch}`,
            name: CHANNEL_NAMES[ch] || ch,
            template: `marketing-detail`,
            section: ch,
            children: []
        }));

        const tree = [
            {
                id: 'biz-1',
                name: BusinessData.profile.name || 'Business 1',
                icon: '🏢',
                children: [
                    {
                        id: 'income-statement',
                        name: 'Income Statement (Overall)',
                        icon: '📊',
                        template: 'income-statement',
                        children: [
                            { id: 'fin-projection', name: 'Financial Projection', icon: '📈', template: 'financial-projection', children: [] },
                            { id: 'revenue-cogs', name: 'Revenue & COGS', icon: '💵', template: 'revenue-cogs', children: [] },
                            {
                                id: 'marketing',
                                name: 'Marketing',
                                icon: '📢',
                                template: 'marketing-detail',
                                children: marketingChildren
                            },
                            { id: 'admin', name: 'Admin', icon: '🏛️', template: 'admin-detail', children: [] },
                            { id: 'rnd', name: 'R&D', icon: '🔬', template: 'rnd-detail', children: [] },
                            { id: 'booth-customer', name: 'Booth / Customer', icon: '🎪', template: 'booth-customer', children: [] },
                            { id: 'amortization', name: 'Amortization', icon: '📉', template: 'amortization-detail', children: [] },
                        ]
                    },
                    { id: 'cash-flow', name: 'Cash Flow', icon: '💰', template: 'cash-flow', children: [] },
                    { id: 'runway', name: 'Runway', icon: '🛫', template: 'runway', children: [] },
                    { id: 'unit-economics', name: 'Unit Economics', icon: '📊', template: 'unit-economics', children: [] },
                ]
            }
        ];

        return tree;
    }

    // ---- Generate default data from parsed input ----
    function generateDefaultData(parsed) {
        const n = parsed.numbers;
        const months = BusinessData.emptyMonths;

        // Revenue
        if (n.unitPrice && n.unitsSold) {
            const monthlyRev = n.unitPrice * n.unitsSold;
            BusinessData.setRevenue({
                unitsSold: months(n.unitsSold),
                unitPrice: n.unitPrice,
                monthly: months(monthlyRev),
            });
        }

        // COGS
        if (n.unitCost && n.unitsSold) {
            const monthlyCogs = n.unitCost * n.unitsSold;
            BusinessData.setCOGS({
                unitCost: n.unitCost,
                monthly: months(monthlyCogs),
            });
        }

        // Marketing channels
        const channelCount = parsed.channels.length;
        const perChannel = n.marketingBudget > 0 ? Math.round(n.marketingBudget / channelCount) : 0;
        parsed.channels.forEach(ch => {
            BusinessData.setMarketingChannel(ch, {
                label: CHANNEL_NAMES[ch] || ch,
                monthly: months(perChannel),
            });
        });

        // R&D
        if (n.rndCost) {
            const monthlyRnd = Math.round(n.rndCost / 12);
            BusinessData.setRnD({ totalBudget: n.rndCost, monthly: months(monthlyRnd) });
        }

        // Unit Economics
        const cac = n.unitsSold > 0 ? Math.round(n.marketingBudget / n.unitsSold) : 150;
        const arpu = n.unitPrice || 299;
        const unitCost = n.unitCost || 60;
        const marginPct = arpu > 0 ? ((arpu - unitCost) / arpu * 100) : 60;
        const ltv = arpu * 12; // Simple assumption: 1 year retention

        BusinessData.setUnitEconomics({
            cac: cac || 150,
            ltv: ltv || 3600,
            arpu: arpu,
            churnRate: 5,
            contributionMargin: Math.round(marginPct),
            totalCustomers: n.unitsSold || 1000,
            monthlyNewCustomers: Math.round((n.unitsSold || 1000) / 10),
        });

        // Generate projection estimates (simple growth assumption)
        const baseRev = n.unitPrice * n.unitsSold * 12 || 500000;
        const baseCogs = n.unitCost * n.unitsSold * 12 || 150000;
        const baseMkt = n.marketingBudget || 200000;
        BusinessData.setProjection({
            revenue: [baseRev, baseRev * 2, baseRev * 4, baseRev * 7, baseRev * 12],
            cogs: [baseCogs, baseCogs * 1.8, baseCogs * 3, baseCogs * 5, baseCogs * 8],
            marketing: [baseMkt, baseMkt * 1.5, baseMkt * 2.5, baseMkt * 3.5, baseMkt * 4],
            admin: [300000, 400000, 500000, 650000, 800000],
            rnd: [n.rndCost || 100000, 120000, 150000, 200000, 250000],
            amortization: [50000, 50000, 80000, 100000, 120000],
        });
    }

    // ---- Main entry: process business description ----
    function generate(description, bizName) {
        const parsed = parseDescription(description);

        BusinessData.setProfile({
            name: bizName || 'Business 1',
            type: parsed.type,
            description: description,
            product: parsed.product,
            channels: parsed.channels,
        });

        generateDefaultData(parsed);

        const tree = generateSidebarTree(parsed);
        BusinessData.setSidebarTree(tree);

        return { parsed, tree };
    }

    return { generate, parseDescription, CHANNEL_NAMES };
})();
