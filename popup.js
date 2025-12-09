document.addEventListener('DOMContentLoaded', () => {
    // Load saved credentials
    chrome.storage.sync.get(['username', 'password'], (items) => {
        if (items.username) document.getElementById('username').value = items.username;
        if (items.password) document.getElementById('password').value = items.password;
    });

    // Save credentials
    document.getElementById('save').addEventListener('click', () => {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        chrome.storage.sync.set({ username, password }, () => {
            const status = document.getElementById('status');
            status.style.display = 'block';
            setTimeout(() => {
                status.style.display = 'none';
            }, 2000);
        });
    });
});
