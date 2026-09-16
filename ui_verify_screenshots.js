const { chromium } = require('playwright');
const path = require('path');

(async () => {
    console.log("Launching browser...");
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // Log console errors and logs
    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    page.on('pageerror', err => console.error('BROWSER ERROR:', err.message));

    console.log("Navigating to local site...");
    await page.goto('http://localhost:8000/index.html');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle');
    
    // Wait extra seconds for WebGL canvases and dynamic modules to render
    console.log("Waiting for animations and dynamic rendering to initialize...");
    await page.waitForTimeout(3000);

    await page.evaluate(() => {
        document.querySelectorAll('.animate-in').forEach(el => el.classList.add('visible'));
    });

    console.log("Capturing full-page desktop screenshot...");
    await page.setViewportSize({ width: 1440, height: 900 });
    // Disable animations and set styling overrides to stabilize layout heights
    await page.evaluate(() => {
        const style = document.createElement('style');
        style.textContent = `
            * {
                transition: none !important;
                animation: none !important;
            }
        `;
        document.head.appendChild(style);
    });
    await page.screenshot({ 
        path: path.join(__dirname, 'visual_audit_verified', 'verified_desktop_dark_full.png'), 
        fullPage: true, 
        timeout: 45000,
        animations: 'disabled'
    });

    console.log("Capturing full-page mobile screenshot...");
    await page.setViewportSize({ width: 375, height: 812 });
    await page.screenshot({ 
        path: path.join(__dirname, 'visual_audit_verified', 'verified_mobile_dark_full.png'), 
        fullPage: true, 
        timeout: 45000,
        animations: 'disabled'
    });
    
    console.log("Screenshots successfully written to visual_audit_verified.");
    await browser.close();
})();
