/**
 * Background Service Worker handling global state and shortcuts.
 */

// Initialize default state
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({ 
        sinhalaEnabled: false,
        visualIndicatorEnabled: true // The requested visual cue setting
    });
});

// Listen for keyboard commands (Ctrl+Shift+S)
chrome.commands.onCommand.addListener((command) => {
    if (command === 'toggle-keyboard') {
        chrome.storage.local.get(['sinhalaEnabled'], (result) => {
            const newState = !result.sinhalaEnabled;
            chrome.storage.local.set({ sinhalaEnabled: newState }, () => {
                // Notify user via a tiny badge on the extension icon
                const badgeText = newState ? 'ON' : 'OFF';
                const badgeColor = newState ? '#4CAF50' : '#F44336';
                
                chrome.action.setBadgeText({ text: badgeText });
                chrome.action.setBadgeBackgroundColor({ color: badgeColor });

                // Also send a message to active tabs so they can update visual indicators if enabled
                chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
                    if (tabs.length > 0) {
                        chrome.tabs.sendMessage(tabs[0].id, { 
                            type: 'STATE_CHANGED', 
                            sinhalaEnabled: newState 
                        }).catch(err => console.log('Content script not ready in active tab.'));
                    }
                });
            });
        });
    }
});

// Optional: listen for storage changes to sync badge
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (changes.sinhalaEnabled) {
        const newState = changes.sinhalaEnabled.newValue;
        const badgeText = newState ? 'ON' : 'OFF';
        const badgeColor = newState ? '#4CAF50' : '#F44336';
        
        chrome.action.setBadgeText({ text: badgeText });
        chrome.action.setBadgeBackgroundColor({ color: badgeColor });
    }
});
