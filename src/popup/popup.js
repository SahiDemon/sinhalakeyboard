document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('sinhalaToggle');
    const optionsBtn = document.getElementById('optionsBtn');

    // Load current state
    chrome.storage.local.get(['sinhalaEnabled'], (res) => {
        toggle.checked = !!res.sinhalaEnabled;
    });

    // Save state when toggled
    toggle.addEventListener('change', (e) => {
        const isEnabled = e.target.checked;
        chrome.storage.local.set({ sinhalaEnabled: isEnabled });

        const badgeText = isEnabled ? 'ON' : 'OFF';
        const badgeColor = isEnabled ? '#4CAF50' : '#F44336';
        
        chrome.action.setBadgeText({ text: badgeText });
        chrome.action.setBadgeBackgroundColor({ color: badgeColor });
    });

    // Open options page
    optionsBtn.addEventListener('click', () => {
        if (chrome.runtime.openOptionsPage) {
            chrome.runtime.openOptionsPage();
        } else {
            window.open(chrome.runtime.getURL('src/options/options.html'));
        }
    });
});
