// ============================================
// Supabase Configuration & Integration
// handles DB connection and table synchronization
// ============================================

const SupabaseService = (() => {
    let client = null;

    // Use environment variables or global defines if available
    // For pure client-side, we fallback to a settings-based or hard-coded check 
    // but the user requested env vars.
    let SUPABASE_URL = '';
    let SUPABASE_ANON_KEY = '';

    function init() {
        SUPABASE_URL = window.SUPABASE_URL || localStorage.getItem('cfox-supabase-url') || '';
        SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY || localStorage.getItem('cfox-supabase-key') || '';

        if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
            console.warn('Supabase credentials missing. Data will be local-only.');
            return false;
        }

        try {
            client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            console.log('✅ Supabase initialized');
            return true;
        } catch (e) {
            console.error('Supabase init failed:', e);
            return false;
        }
    }

    /**
     * Sync financial summary metrics to financial_data table
     */
    async function syncFinancialData() {
        if (!client) return;

        try {
            const metrics = BusinessData.getSurvivalMetrics();
            const is = BusinessData.getIncomeStatement();

            const lastIdx = is.revenue.length - 1;
            const inflow = is.revenue[lastIdx] || 0;
            const opex = is.totalOpex[lastIdx] || 0;
            const cogs = is.cogs[lastIdx] || 0;
            const outflow = opex + cogs;
            const burn = metrics.netMonthlyCashFlow < 0 ? Math.abs(metrics.netMonthlyCashFlow) : 0;

            const { error } = await client
                .from('financial_data')
                .insert([
                    {
                        cash_inflow: inflow,
                        cash_outflow: outflow,
                        burn_rate: burn,
                        runway_months: metrics.runwayMonths || 0,
                        created_at: new Date().toISOString()
                    }
                ]);

            if (error) throw error;
            console.log('📊 Metrics synced to Supabase');
        } catch (e) {
            console.error('Supabase sync error (financial_data):', e);
        }
    }

    /**
     * Save full template state to templates table
     */
    async function saveTemplateState(name, content) {
        if (!client) return;

        try {
            const { error } = await client
                .from('templates')
                .upsert({
                    template_name: name,
                    template_type: 'business_data',
                    template_content: content,
                    created_at: new Date().toISOString()
                }, { onConflict: 'template_name' });

            if (error) throw error;
        } catch (e) {
            console.error('Supabase save error (templates):', e);
        }
    }

    /**
     * Load latest template state
     */
    async function loadLatestTemplate(name) {
        if (!client) return null;

        try {
            const { data, error } = await client
                .from('templates')
                .select('template_content')
                .eq('template_name', name)
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (error && error.code !== 'PGRST116') throw error; // PGRST116 is 'no rows'
            return data ? data.template_content : null;
        } catch (e) {
            console.error('Supabase load error:', e);
            return null;
        }
    }

    return {
        init,
        syncFinancialData,
        saveTemplateState,
        loadLatestTemplate,
        get isConnected() { return !!client; }
    };
})();

// Initialized manually in App boot sequence
