document.addEventListener('DOMContentLoaded', () => {
    const toggleSinhala = document.getElementById('sinhalaToggle');
    const toggleIndicator = document.getElementById('visualIndicatorToggle');
    const saveBtn = document.getElementById('saveBtn');
    const saveMsg = document.getElementById('saveMsg');

    // Load saved settings
    chrome.storage.local.get(['sinhalaEnabled', 'visualIndicatorEnabled'], (res) => {
        toggleSinhala.checked = !!res.sinhalaEnabled;
        toggleIndicator.checked = res.visualIndicatorEnabled !== false; // default true
    });

    // Save logic
    saveBtn.addEventListener('click', () => {
        chrome.storage.local.set({
            sinhalaEnabled: toggleSinhala.checked,
            visualIndicatorEnabled: toggleIndicator.checked
        }, () => {
            
            // Update Extension Badge
            const badgeText = toggleSinhala.checked ? 'ON' : 'OFF';
            const badgeColor = toggleSinhala.checked ? '#4CAF50' : '#F44336';
            chrome.action.setBadgeText({ text: badgeText });
            chrome.action.setBadgeBackgroundColor({ color: badgeColor });

            // Show success message
            saveMsg.style.display = 'inline';
            setTimeout(() => {
                saveMsg.style.display = 'none';
            }, 2000);
        });
    });
});
