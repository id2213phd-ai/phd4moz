import { chromium } from 'playwright';
import * as fs from 'fs';

(async () => {
    console.log('Starting Playwright AI test script...');
    if (!fs.existsSync('tests/test-credentials.json')) {
        console.error('No test credentials found.');
        process.exit(1);
    }
    const { email, password } = JSON.parse(fs.readFileSync('tests/test-credentials.json', 'utf8'));

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        await page.goto('http://127.0.0.1:3000/');

        const isLoginMode = await page.isVisible('button:has-text("Criar nova conta")');
        if (!isLoginMode) {
            await page.click('button:has-text("Já tenho conta — Entrar")');
            await page.waitForTimeout(500);
        }

        await page.fill('input[type="email"]', email);
        await page.fill('input[type="password"]', password);
        await page.click('button[type="submit"]');

        await page.waitForURL(/127\.0\.0\.1:3000\/(dashboard|admin)/, { timeout: 15000 });
        console.log(`Logged in. Sending API request to /api/ai/chat...`);

        // Send fetch request from the browser context
        const response = await page.evaluate(async () => {
            const res = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: 'Hello AI, are you working?' })
            });
            const text = await res.text();
            return { status: res.status, text };
        });

        console.log(`API Response Status: ${response.status}`);
        console.log(`API Response Text: ${response.text.substring(0, 100)}...`);

        if (response.status === 200) {
            console.log('AI Endpoint is functioning correctly!');
        } else {
            console.error('AI Endpoint returned an error.');
        }

    } catch (error) {
        console.error('Failed test:', error);
    } finally {
        await browser.close();
        console.log('Browser closed.');
    }
})();
