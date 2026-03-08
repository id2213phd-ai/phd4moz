import { test, expect } from '@playwright/test';

test.describe('Smoke Tests - PhD4Moz', () => {
    test('Landing page loads and displays hero section', async ({ page }) => {
        // Navigate to the app
        await page.goto('/');

        // Check if the title is correct
        await expect(page).toHaveTitle(/PhD4Moz/);

        // Check if the main heading is visible
        await expect(page.locator('h1').first()).toBeVisible();

        // Check if the login form is present
        await expect(page.locator('input[type="email"]')).toBeVisible();
        await expect(page.locator('input[type="password"]')).toBeVisible();
        await expect(page.locator('button', { hasText: /Entrar/i })).toBeVisible();
    });

    test('Navigation to Auth pages is protected', async ({ page }) => {
        // Attempt to access a protected dashboard route directly
        await page.goto('/dashboard');

        // The middleware should redirect unauthenticated users back to the landing page '/'
        await expect(page).toHaveURL('/');
    });
});
