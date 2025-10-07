// background.js - Desktop notifications and badge management
console.log('🛡️ Background service started');

let autoScanEnabled = false;

// Load settings on startup
chrome.storage.sync.get({ autoScanEnabled: false }, function(result) {
    autoScanEnabled = result.autoScanEnabled;
    console.log('Auto-scan enabled on startup:', autoScanEnabled);
});

// Listen for messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('📨 Background received:', request.action);
    
    if (request.action === "showDesktopNotification") {
        showDesktopNotification(request.result, request.isAutoScan);
    }
    
    if (request.action === "updateBadge") {
        updateExtensionBadge(request.result);
    }
    
    if (request.action === "openExtension") {
        chrome.action.openPopup();
    }
    
    if (request.action === "toggleAutoScan") {
        autoScanEnabled = request.enabled;
        chrome.storage.sync.set({ autoScanEnabled: autoScanEnabled });
    }
    
    sendResponse({ received: true });
});

function showDesktopNotification(result, isAutoScan) {
    if (!result.is_phishing || result.confidence < 70) return;
    
    const notificationOptions = {
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: '🚨 Phishing Detected!',
        message: `${result.domain} - ${result.confidence}% confidence${isAutoScan ? ' (Auto-scan)' : ''}`,
        priority: 2,
        requireInteraction: true
    };
    
    chrome.notifications.create('phishing-warning', notificationOptions);
}

function updateExtensionBadge(result) {
    if (result.is_phishing) {
        // Red badge for phishing
        chrome.action.setBadgeBackgroundColor({ color: '#d32f2f' });
        chrome.action.setBadgeText({ text: '!' });
        chrome.action.setBadgeTextColor({ color: '#ffffff' });
    } else {
        // Green badge for safe
        chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
        chrome.action.setBadgeText({ text: '✓' });
        chrome.action.setBadgeTextColor({ color: '#ffffff' });
    }
}

// Listen for URL changes for auto-scan
chrome.webNavigation.onCompleted.addListener((details) => {
    if (autoScanEnabled && details.frameId === 0) {
        console.log('🔄 URL changed, triggering auto-scan:', details.url);
        
        setTimeout(() => {
            chrome.tabs.sendMessage(details.tabId, {
                action: "autoScanPage",
                url: details.url
            }).catch(error => {
                console.log('Content script not ready yet');
            });
        }, 1000);
    }
});