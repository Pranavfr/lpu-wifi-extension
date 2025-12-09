// Helper to wait for element presence
function waitForElement(selector) {
    return new Promise((resolve) => {
        if (document.querySelector(selector)) {
            return resolve(document.querySelector(selector));
        }

        const observer = new MutationObserver((mutations) => {
            if (document.querySelector(selector)) {
                observer.disconnect();
                resolve(document.querySelector(selector));
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    });
}

// Main logic
(async function () {
    console.log('LPU WiFi Auto Login: Content script loaded');

    // get credentials
    chrome.storage.sync.get(['username', 'password'], async (items) => {
        if (!items.username || !items.password) {
            console.log('LPU WiFi Auto Login: No credentials saved.');
            return;
        }

        try {
            console.log('LPU WiFi Auto Login: Waiting for inputs...');
            const userField = await waitForElement('input[name="username"]');
            const passField = await waitForElement('input[name="password"]');

            // Sometimes the checkbox might be identified by ID or type directly
            // The user mentioned "ticking the first checkbox (Terms & Conditions)"
            // But also said "input[type='checkbox']". Let's try looking for a generic checkbox first or specific if we had a selector.
            // Based on typical forms, let's assume 'input[type="checkbox"]' is safe for "first checkbox".
            const checkbox = await waitForElement('input[type="checkbox"]');

            // Wait for submit button too, usually type="submit" or specific class/id.
            // User said "Login submit button". Often <button type="submit"> or <input type="submit">.
            // Let's look for a generic submit button or button with "Login" text if possible, but selector is safer.
            // We will try a few common selectors for submit button if not strictly defined.
            // However, user prompt implied simple requirement. Let's try 'button[type="submit"]' or 'input[type="submit"]'.
            // If the page is `https://internet.lpu.in/`, it often has a specific button. 
            // Let's start with a broad selector that targets the likely submit button.
            const submitBtn = await waitForElement('button[type="submit"], input[type="submit"], button.btn-primary, button.btn-login');

            console.log('LPU WiFi Auto Login: Elements found. Filling...');

            // Set values and dispatch events to Ensure framework (like React/Angular) picking it up
            userField.value = items.username;
            userField.dispatchEvent(new Event('input', { bubbles: true }));
            userField.dispatchEvent(new Event('change', { bubbles: true }));

            passField.value = items.password;
            passField.dispatchEvent(new Event('input', { bubbles: true }));
            passField.dispatchEvent(new Event('change', { bubbles: true }));

            if (!checkbox.checked) {
                checkbox.click();
                // or checkbox.checked = true; checkbox.dispatchEvent(new Event('change'));
            }

            console.log('LPU WiFi Auto Login: Waiting 500ms before click...');

            setTimeout(() => {
                console.log('LPU WiFi Auto Login: Clicking login...');
                submitBtn.click();
            }, 500);

        } catch (err) {
            console.error('LPU WiFi Auto Login Error:', err);
        }
    });

})();
