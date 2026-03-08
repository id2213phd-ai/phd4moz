import { chromium } from 'playwright';

(async () => {
    console.log('Starting Playwright script...');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    page.on('console', msg => console.log(`[Browser Console] ${msg.type()}: ${msg.text()}`));
    page.on('pageerror', error => console.error(`[Browser Error] ${error.message}`));

    console.log('Navigating to http://127.0.0.1:3000...');
    try {
        await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle', timeout: 60000 });
        console.log('Page loaded.');

        await page.screenshot({ path: 'landing_page_local.png', fullPage: true });
        console.log('Screenshot saved to landing_page_local.png');

        const title = await page.title();
        console.log(`Page title: ${title}`);
    } catch (error) {
        console.error('Failed to load page:', error);
    } finally {
        await browser.close();
        console.log('Browser closed.');
    }
})();
