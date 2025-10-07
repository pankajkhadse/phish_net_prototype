// // content.js - Data Collector
// console.log('🛡️ Phishing Protector Content Script loaded');

// // Listen for messages from popup
// chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
//     console.log('📨 Content script received:', request.action);
    
//     if (request.action === "scanCurrentPage" || request.action === "autoScanPage") {
//         const scanResult = performScan(request.action === "autoScanPage");
//         sendResponse(scanResult);
//         return true;
//     }
// });

// function performScan(isAutoScan = false) {
//     console.log(`🎯 ${isAutoScan ? 'Auto' : 'Manual'} scanning page:`, window.location.href);
    
//     // Collect page data
//     const pageData = collectPageData();
//     const scanId = generateScanId();
    
//     console.log('📊 Collected page data:', {
//         url: pageData.url,
//         domain: pageData.domain,
//         features: pageData.features_analyzed
//     });
    
//     // Send to ML backend for processing
//     sendToMLBackend(pageData, scanId, isAutoScan);
    
//     return {
//         status: 'scan_started',
//         scan_id: scanId,
//         is_auto_scan: isAutoScan,
//         url: window.location.href
//     };
// }

// function collectPageData() {
//     const url = new URL(window.location.href);
//     const pageText = document.body.innerText.toLowerCase();
    
//     return {
//         // Basic URL info
//         url: window.location.href,
//         domain: url.hostname,
//         title: document.title,
        
//         // URL structure features
//         url_length: window.location.href.length,
//         domain_length: url.hostname.length,
//         num_subdomains: url.hostname.split('.').length - 2,
//         has_https: window.location.protocol === 'https:',
        
//         // Content analysis
//         content_length: pageText.length,
//         num_forms: document.forms.length,
//         num_password_fields: document.querySelectorAll('input[type="password"]').length,
//         num_input_fields: document.querySelectorAll('input').length,
        
//         // Keyword analysis
//         urgency_keywords: countKeywords(pageText, ['urgent', 'immediately', 'asap', 'right away']),
//         security_keywords: countKeywords(pageText, ['verify', 'confirm', 'security', 'protect']),
//         login_keywords: countKeywords(pageText, ['login', 'sign in', 'password', 'account']),
        
//         // Additional features
//         num_images: document.images.length,
//         num_scripts: document.scripts.length,
//         num_links: document.links.length,
        
//         timestamp: new Date().toISOString(),
//         features_analyzed: 15 // Total number of features extracted
//     };
// }

// async function sendToMLBackend(pageData, scanId, isAutoScan) {
//     console.log('📤 Sending data to ML backend...');
    
//     try {
//         // Try to send to real ML backend
//         const response = await fetch('http://localhost:5000/predict', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify({
//                 scan_id: scanId,
//                 page_data: pageData,
//                 is_auto_scan: isAutoScan
//             })
//         });

//         if (response.ok) {
//             const mlResult = await response.json();
//             console.log('🤖 Real ML result:', mlResult);
//             sendResultToPopup(mlResult.prediction, scanId, isAutoScan, pageData);
//         } else {
//             throw new Error('ML backend not available');
//         }
        
//     } catch (error) {
//         console.log('🔧 ML backend not available, using mock analysis');
//         // Fallback to mock analysis if ML backend is not running
//         simulateMockMLProcessing(pageData, scanId, isAutoScan);
//     }
// }

// function simulateMockMLProcessing(pageData, scanId, isAutoScan) {
//     console.log('🔄 Simulating ML processing...');
    
//     // Simulate processing delay (2-4 seconds)
//     const processingTime = 2000 + Math.random() * 2000;
    
//     setTimeout(() => {
//         // Mock ML analysis based on page features
//         const mockResult = generateMockMLResult(pageData);
        
//         console.log('🤖 Mock ML analysis complete:', mockResult);
//         sendResultToPopup(mockResult, scanId, isAutoScan, pageData);
        
//     }, processingTime);
// }

// function generateMockMLResult(pageData) {
//     let riskScore = 0;
//     let reasons = [];
    
//     // Calculate risk based on features (mock logic)
//     if (pageData.url_length > 100) { riskScore += 20; reasons.push('Long URL'); }
//     if (pageData.num_subdomains > 2) { riskScore += 15; reasons.push('Multiple subdomains'); }
//     if (!pageData.has_https) { riskScore += 25; reasons.push('No HTTPS'); }
//     if (pageData.urgency_keywords > 2) { riskScore += 20; reasons.push('Urgent language'); }
//     if (pageData.security_keywords > 3) { riskScore += 15; reasons.push('Security keywords'); }
//     if (pageData.num_password_fields > 0) { riskScore += 10; reasons.push('Password fields'); }
    
//     // Random factor to make it interesting
//     riskScore += Math.random() * 10;
    
//     riskScore = Math.min(riskScore, 95);
//     riskScore = Math.max(riskScore, 5);
    
//     const isPhishing = riskScore > 40;
//     const confidence = isPhishing ? Math.round(riskScore) : Math.round(100 - riskScore);
    
//     return {
//         is_phishing: isPhishing,
//         confidence: confidence,
//         risk_level: riskScore > 60 ? 'high' : riskScore > 30 ? 'medium' : 'low',
//         reasons: reasons.length > 0 ? reasons : ['No suspicious patterns detected'],
//         url: pageData.url,
//         domain: pageData.domain,
//         features_analyzed: pageData.features_analyzed,
//         model_type: 'mock_analysis' // Will be 'real_ml' when using actual backend
//     };
// }

// function sendResultToPopup(result, scanId, isAutoScan, pageData) {
//     console.log('📨 Sending result to popup:', result);
    
//     chrome.runtime.sendMessage({
//         action: "scanCompleted",
//         scan_id: scanId,
//         result: result,
//         is_auto_scan: isAutoScan,
//         timestamp: new Date().toISOString(),
//         page_data: pageData
//     }).then(() => {
//         console.log('✅ Result sent to popup successfully');
//     }).catch(error => {
//         console.log('📌 Popup not open, result saved for next open');
//     });
// }

// // Utility functions
// function countKeywords(text, keywords) {
//     return keywords.reduce((count, keyword) => {
//         const regex = new RegExp(keyword, 'gi');
//         const matches = text.match(regex);
//         return count + (matches ? matches.length : 0);
//     }, 0);
// }

// function generateScanId() {
//     return 'scan_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
// }

// // Auto-scan on page load if enabled
// chrome.storage.sync.get({ autoScanEnabled: false }, function(result) {
//     if (result.autoScanEnabled) {
//         console.log('🚀 Auto-scan enabled, starting scan...');
//         // Small delay to ensure page is fully loaded
//         setTimeout(() => {
//             performScan(true);
//         }, 1500);
//     }
// });

// console.log('✅ Content script ready for scanning');

// content.js - Enhanced with in-page notifications
console.log('🛡️ Phishing Protector Content Script loaded');

// Notification manager
class NotificationManager {
    constructor() {
        this.currentNotification = null;
        this.notificationTimeout = null;
    }

    showNotification(result, isAutoScan = false) {
        // Remove any existing notification
        this.removeNotification();

        // Create notification based on risk level
        if (result.risk_level === 'high' || result.is_phishing) {
            this.showPhishingWarning(result, isAutoScan);
        } else if (result.risk_level === 'medium') {
            this.showWarning(result, isAutoScan);
        } else {
            this.showSafeBadge(result, isAutoScan);
        }

        // Also update extension badge
        this.updateExtensionBadge(result);
    }

    showPhishingWarning(result, isAutoScan) {
        const notification = document.createElement('div');
        notification.id = 'phishing-warning-notification';
        notification.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            background: linear-gradient(90deg, #d32f2f, #f44336);
            color: white;
            padding: 15px 20px;
            font-family: Arial, sans-serif;
            font-size: 14px;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: space-between;
            animation: slideDown 0.5s ease-out;
        `;

        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 18px;">🚨</span>
                <div>
                    <strong>PHISHING DETECTED</strong>
                    <div style="font-size: 12px; opacity: 0.9;">
                        ${result.domain} - ${result.confidence}% confidence
                        ${isAutoScan ? ' (Auto-scan)' : ''}
                    </div>
                </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
                <button id="phishing-learn-more" style="
                    background: rgba(255,255,255,0.2); 
                    border: 1px solid white; 
                    color: white; 
                    padding: 6px 12px; 
                    border-radius: 4px; 
                    cursor: pointer;
                    font-size: 12px;
                ">Learn More</button>
                <button id="phishing-dismiss" style="
                    background: white; 
                    border: none; 
                    color: #d32f2f; 
                    padding: 6px 12px; 
                    border-radius: 4px; 
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: bold;
                ">Dismiss</button>
            </div>
        `;

        document.body.appendChild(notification);
        this.currentNotification = notification;

        // Add event listeners
        document.getElementById('phishing-dismiss').addEventListener('click', () => {
            this.removeNotification();
        });

        document.getElementById('phishing-learn-more').addEventListener('click', () => {
            this.showDetailedInfo(result);
        });

        // Show desktop notification for critical phishing
        this.showDesktopNotification(result, isAutoScan);
    }

    showWarning(result, isAutoScan) {
        const notification = document.createElement('div');
        notification.id = 'phishing-warning-notification';
        notification.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            background: linear-gradient(90deg, #ff9800, #ffb74d);
            color: white;
            padding: 12px 20px;
            font-family: Arial, sans-serif;
            font-size: 13px;
            z-index: 10000;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            justify-content: space-between;
            animation: slideDown 0.5s ease-out;
        `;

        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 16px;">⚠️</span>
                <div>
                    <strong>Suspicious Website Detected</strong>
                    <div style="font-size: 11px; opacity: 0.9;">
                        ${result.domain} - ${result.confidence}% confidence
                        ${isAutoScan ? ' (Auto-scan)' : ''}
                    </div>
                </div>
            </div>
            <button id="warning-dismiss" style="
                background: rgba(255,255,255,0.2); 
                border: 1px solid white; 
                color: white; 
                padding: 4px 8px; 
                border-radius: 4px; 
                cursor: pointer;
                font-size: 11px;
            ">Dismiss</button>
        `;

        document.body.appendChild(notification);
        this.currentNotification = notification;

        document.getElementById('warning-dismiss').addEventListener('click', () => {
            this.removeNotification();
        });
    }

    showSafeBadge(result, isAutoScan) {
        const badge = document.createElement('div');
        badge.id = 'phishing-safe-badge';
        badge.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(90deg, #4CAF50, #66bb6a);
            color: white;
            padding: 8px 12px;
            border-radius: 20px;
            font-family: Arial, sans-serif;
            font-size: 12px;
            font-weight: bold;
            z-index: 10000;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 6px;
            animation: fadeIn 0.5s ease-out;
            cursor: pointer;
        `;

        badge.innerHTML = `
            <span>🛡️</span>
            <span>SAFE</span>
        `;

        badge.title = `${result.domain} - ${result.confidence}% confidence${isAutoScan ? ' (Auto-scanned)' : ''}`;

        document.body.appendChild(badge);
        this.currentNotification = badge;

        // Auto-hide safe badge after 5 seconds
        this.notificationTimeout = setTimeout(() => {
            this.removeNotification();
        }, 5000);

        // Click to show details
        badge.addEventListener('click', () => {
            this.showQuickDetails(result);
        });
    }

    showQuickDetails(result) {
        // Remove existing badge
        this.removeNotification();

        // Show detailed card
        const detailCard = document.createElement('div');
        detailCard.id = 'phishing-detail-card';
        detailCard.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border: 2px solid #4CAF50;
            border-radius: 10px;
            padding: 15px;
            font-family: Arial, sans-serif;
            font-size: 12px;
            z-index: 10001;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            max-width: 250px;
            animation: fadeIn 0.3s ease-out;
        `;

        const reasonsHTML = result.reasons && result.reasons.length > 0 
            ? `<div style="margin-top: 8px;"><strong>Reasons:</strong><ul style="margin: 4px 0; padding-left: 15px;">${result.reasons.map(reason => `<li>${reason}</li>`).join('')}</ul></div>`
            : '';

        detailCard.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span style="font-size: 16px;">✅</span>
                <strong style="color: #4CAF50;">SAFE</strong>
            </div>
            <div><strong>Domain:</strong> ${result.domain}</div>
            <div><strong>Confidence:</strong> ${result.confidence}%</div>
            <div><strong>Model:</strong> ${result.model_type}</div>
            ${reasonsHTML}
            <button id="close-detail-card" style="
                margin-top: 10px;
                background: #4CAF50;
                color: white;
                border: none;
                padding: 6px 12px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 11px;
                width: 100%;
            ">Close</button>
        `;

        document.body.appendChild(detailCard);
        this.currentNotification = detailCard;

        document.getElementById('close-detail-card').addEventListener('click', () => {
            this.removeNotification();
        });
    }

    showDetailedInfo(result) {
        // Show more detailed information in a modal
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            z-index: 10002;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: fadeIn 0.3s ease-out;
        `;

        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 10px;
                padding: 20px;
                max-width: 400px;
                max-height: 80vh;
                overflow-y: auto;
                font-family: Arial, sans-serif;
            ">
                <h3 style="color: #d32f2f; margin: 0 0 15px 0;">🚨 Phishing Warning Details</h3>
                <div style="margin-bottom: 10px;"><strong>URL:</strong> ${result.url}</div>
                <div style="margin-bottom: 10px;"><strong>Confidence:</strong> ${result.confidence}%</div>
                <div style="margin-bottom: 10px;"><strong>Risk Level:</strong> ${result.risk_level}</div>
                <div style="margin-bottom: 15px;"><strong>Model:</strong> ${result.model_type}</div>
                
                <div style="margin-bottom: 10px;"><strong>Reasons:</strong></div>
                <ul style="margin: 0 0 15px 0; padding-left: 20px;">
                    ${result.reasons.map(reason => `<li>${reason}</li>`).join('')}
                </ul>
                
                <div style="display: flex; gap: 10px;">
                    <button id="close-modal" style="
                        background: #757575;
                        color: white;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 4px;
                        cursor: pointer;
                        flex: 1;
                    ">Close</button>
                    <button id="open-extension" style="
                        background: #2196F3;
                        color: white;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 4px;
                        cursor: pointer;
                        flex: 1;
                    ">Open Extension</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('close-modal').addEventListener('click', () => {
            modal.remove();
        });

        document.getElementById('open-extension').addEventListener('click', () => {
            chrome.runtime.sendMessage({ action: "openExtension" });
            modal.remove();
        });
    }

    showDesktopNotification(result, isAutoScan) {
        if (result.is_phishing && result.confidence > 70) {
            chrome.runtime.sendMessage({
                action: "showDesktopNotification",
                result: result,
                isAutoScan: isAutoScan
            });
        }
    }

    updateExtensionBadge(result) {
        chrome.runtime.sendMessage({
            action: "updateBadge",
            result: result
        });
    }

    removeNotification() {
        if (this.currentNotification) {
            this.currentNotification.remove();
            this.currentNotification = null;
        }
        if (this.notificationTimeout) {
            clearTimeout(this.notificationTimeout);
            this.notificationTimeout = null;
        }
    }
}

// Initialize notification manager
const notificationManager = new NotificationManager();

// Listen for messages from popup and background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('📨 Content script received:', request.action);
    
    if (request.action === "scanCurrentPage" || request.action === "autoScanPage") {
        const scanResult = performScan(request.action === "autoScanPage");
        sendResponse(scanResult);
        return true;
    }
});

function performScan(isAutoScan = false) {
    console.log(`🎯 ${isAutoScan ? 'Auto' : 'Manual'} scanning page:`, window.location.href);
    
    const pageData = collectPageData();
    const scanId = generateScanId();
    
    console.log('📊 Collected page data:', {
        url: pageData.url,
        domain: pageData.domain,
        features: pageData.features_analyzed
    });
    
    sendToMLBackend(pageData, scanId, isAutoScan);
    
    return {
        status: 'scan_started',
        scan_id: scanId,
        is_auto_scan: isAutoScan,
        url: window.location.href
    };
}

function collectPageData() {
    const url = new URL(window.location.href);
    const pageText = document.body.innerText.toLowerCase();
    
    return {
        // Basic URL info
        url: window.location.href,
        domain: url.hostname,
        title: document.title,
        
        // URL structure features
        url_length: window.location.href.length,
        domain_length: url.hostname.length,
        num_dots: (window.location.href.match(/\./g) || []).length,
        num_hyphens: (window.location.href.match(/-/g) || []).length,
        num_underscores: (window.location.href.match(/_/g) || []).length,
        num_slashes: (window.location.href.match(/\//g) || []).length,
        num_digits: (window.location.href.match(/\d/g) || []).length,
        has_https: window.location.protocol === 'https:',
        
        // Domain features
        num_subdomains: url.hostname.split('.').length - 2,
        has_ip: /^\d+\.\d+\.\d+\.\d+$/.test(url.hostname) ? 1 : 0,
        tld_length: url.hostname.split('.').pop().length,
        
        // Content analysis
        content_length: pageText.length,
        num_forms: document.forms.length,
        num_password_fields: document.querySelectorAll('input[type="password"]').length,
        num_input_fields: document.querySelectorAll('input').length,
        
        // Keyword analysis
        urgency_keywords: countKeywords(pageText, ['urgent', 'immediately', 'asap', 'right away']),
        security_keywords: countKeywords(pageText, ['verify', 'confirm', 'security', 'protect']),
        login_keywords: countKeywords(pageText, ['login', 'sign in', 'password', 'account']),
        brand_names: countKeywords(pageText, ['paypal', 'facebook', 'google', 'amazon', 'microsoft']),
        
        // Additional features
        num_images: document.images.length,
        num_scripts: document.scripts.length,
        num_links: document.links.length,
        is_shortened: isShortenedUrl(url.hostname),
        special_char_ratio: calculateSpecialCharRatio(window.location.href),
        entropy: calculateEntropy(window.location.href),
        
        timestamp: new Date().toISOString(),
        features_analyzed: 23
    };
}

async function sendToMLBackend(pageData, scanId, isAutoScan) {
    console.log('📤 Sending data to ML backend...');
    
    try {
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                scan_id: scanId,
                page_data: pageData,
                is_auto_scan: isAutoScan
            })
        });

        if (response.ok) {
            const mlResult = await response.json();
            console.log('🤖 Real ML result:', mlResult);
            
            // Show in-page notification for auto-scans
            if (isAutoScan) {
                notificationManager.showNotification(mlResult.prediction, true);
            }
            
            sendResultToPopup(mlResult.prediction, scanId, isAutoScan, pageData);
        } else {
            throw new Error('ML backend not available');
        }
        
    } catch (error) {
        console.log('🔧 ML backend not available, using mock analysis');
        simulateMockMLProcessing(pageData, scanId, isAutoScan);
    }
}

function simulateMockMLProcessing(pageData, scanId, isAutoScan) {
    console.log('🔄 Simulating ML processing...');
    
    const processingTime = 1500 + Math.random() * 1000;
    
    setTimeout(() => {
        const mockResult = generateMockMLResult(pageData);
        
        console.log('🤖 Mock ML analysis complete:', mockResult);
        
        // Show in-page notification for auto-scans
        if (isAutoScan) {
            notificationManager.showNotification(mockResult, true);
        }
        
        sendResultToPopup(mockResult, scanId, isAutoScan, pageData);
        
    }, processingTime);
}

function generateMockMLResult(pageData) {
    let riskScore = 0;
    let reasons = [];
    
    // Calculate risk based on features (mock logic)
    if (pageData.url_length > 100) { riskScore += 15; reasons.push('Long URL'); }
    if (pageData.num_subdomains > 3) { riskScore += 10; reasons.push('Multiple subdomains'); }
    if (!pageData.has_https) { riskScore += 20; reasons.push('No HTTPS'); }
    if (pageData.urgency_keywords > 2) { riskScore += 15; reasons.push('Urgent language'); }
    if (pageData.security_keywords > 3) { riskScore += 10; reasons.push('Security keywords'); }
    if (pageData.login_keywords > 1) { riskScore += 10; reasons.push('Login references'); }
    if (pageData.num_password_fields > 0) { riskScore += 15; reasons.push('Password fields'); }
    if (pageData.brand_names > 0) { riskScore += 20; reasons.push('Brand names detected'); }
    
    riskScore += Math.random() * 10;
    riskScore = Math.min(riskScore, 95);
    
    const isPhishing = riskScore > 40;
    const confidence = isPhishing ? Math.round(riskScore) : Math.round(100 - riskScore);
    
    return {
        is_phishing: isPhishing,
        confidence: confidence,
        risk_level: riskScore > 60 ? 'high' : riskScore > 30 ? 'medium' : 'low',
        reasons: reasons.length > 0 ? reasons : ['No suspicious patterns detected'],
        url: pageData.url,
        domain: pageData.domain,
        features_analyzed: pageData.features_analyzed,
        model_type: 'mock_analysis'
    };
}

function sendResultToPopup(result, scanId, isAutoScan, pageData) {
    console.log('📨 Sending result to popup:', result);
    
    chrome.runtime.sendMessage({
        action: "scanCompleted",
        scan_id: scanId,
        result: result,
        is_auto_scan: isAutoScan,
        timestamp: new Date().toISOString(),
        page_data: pageData
    }).then(() => {
        console.log('✅ Result sent to popup successfully');
    }).catch(error => {
        console.log('📌 Popup not open, result saved for next open');
    });
}

// Utility functions
function countKeywords(text, keywords) {
    return keywords.reduce((count, keyword) => {
        const regex = new RegExp(keyword, 'gi');
        const matches = text.match(regex);
        return count + (matches ? matches.length : 0);
    }, 0);
}

function isShortenedUrl(domain) {
    const shorteners = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly'];
    return shorteners.some(short => domain.includes(short)) ? 1 : 0;
}

function calculateSpecialCharRatio(url) {
    const totalChars = url.length;
    const specialChars = url.replace(/[a-zA-Z0-9.\-\/_:=?&]/g, '').length;
    return specialChars / totalChars;
}

function calculateEntropy(text) {
    if (!text) return 0;
    const charCount = {};
    for (let char of text) {
        charCount[char] = (charCount[char] || 0) + 1;
    }
    let entropy = 0;
    const textLength = text.length;
    for (let char in charCount) {
        const p = charCount[char] / textLength;
        entropy -= p * Math.log2(p);
    }
    return entropy;
}

function generateScanId() {
    return 'scan_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from { transform: translateY(-100%); }
        to { transform: translateY(0); }
    }
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

// Auto-scan on page load if enabled
chrome.storage.sync.get({ autoScanEnabled: false }, function(result) {
    if (result.autoScanEnabled) {
        console.log('🚀 Auto-scan enabled, starting scan...');
        setTimeout(() => {
            performScan(true);
        }, 1000);
    }
});

console.log('✅ Content script ready with in-page notifications');