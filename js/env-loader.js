/**
 * EnvLoader — Helper to fetch and parse .env files in vanilla JS
 * For local development or static hosting where .env is accessible via fetch.
 */
const EnvLoader = (() => {
    const env = {};

    async function init() {
        try {
            const response = await fetch('.env');
            if (!response.ok) {
                console.warn('.env file not found or not accessible. Skipping auto-load.');
                return;
            }

            const text = await response.text();
            const lines = text.split('\n');

            lines.forEach(line => {
                const parts = line.split('=');
                if (parts.length >= 2) {
                    const key = parts[0].trim();
                    const value = parts.slice(1).join('=').trim();
                    if (key) {
                        env[key] = value;
                        // Set globally for easy access
                        window[key] = value;
                    }
                }
            });
            console.log('🌐 Environment variables loaded from .env');
        } catch (e) {
            console.error('Failed to load .env:', e);
        }
    }

    return { init, get: (key) => env[key] };
})();
