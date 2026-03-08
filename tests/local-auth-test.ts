import { chromium } from 'playwright';
import * as fs from 'fs';

(async () => {
    console.log('Starting Playwright auth test script...');

    // Read credentials
    if (!fs.existsSync('tests/test-credentials.json')) {
        console.error('No test credentials found. Run create-test-user.ts first.');
        process.exit(1);
    }
    const { email, password } = JSON.parse(fs.readFileSync('tests/test-credentials.json', 'utf8'));

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    page.on('console', msg => console.log(`[Browser Console] ${msg.type()}: ${msg.text()}`));
    page.on('pageerror', error => console.error(`[Browser Error] ${error.message}`));

    try {
        console.log('1. Navigating to landing page...');
        await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle' });

        console.log(`2. Submitting login for ${email}...`);

        // Ensure we are in login mode
        const isLoginMode = await page.isVisible('button:has-text("Criar nova conta")');
        if (!isLoginMode) {
            await page.click('button:has-text("Já tenho conta — Entrar")');
            await page.waitForTimeout(500);
        }

        await page.fill('input[type="email"]', email);
        await page.fill('input[type="password"]', password);
        await page.click('button[type="submit"]');

        console.log('3. Waiting for route transition to /dashboard or /admin...');
        await page.waitForURL(/http:\/\/127\.0\.0\.1:3000\/(dashboard|admin)/, { timeout: 15000 });
        console.log(`Successfully reached ${page.url()}!`);

        await page.screenshot({ path: 'dashboard_local.png', fullPage: true });
        console.log('Screenshot saved to dashboard_local.png');

    } catch (error) {
        console.error('Failed test:', error);
        await page.screenshot({ path: 'error_state.png', fullPage: true });
        console.log('Error screenshot saved to error_state.png');
    } finally {
        await browser.close();
        console.log('Browser closed.');
    }
})();
