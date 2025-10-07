// // popup.js - Main Controller
// console.log('🛡️ Phishing Protector Popup loaded');

// let autoScanEnabled = false;
// let recentScans = [];
// let isScanning = false;

// document.addEventListener('DOMContentLoaded', function() {
//     console.log('✅ DOM ready, initializing popup...');
//     initializePopup();
// });

// async function initializePopup() {
//     await loadSettings();
//     await loadRecentScans();
//     setupEventListeners();
//     updateUI();
//     console.log('🎉 Popup initialized');
// }

// async function loadSettings() {
//     try {
//         const result = await chrome.storage.sync.get({ autoScanEnabled: false });
//         autoScanEnabled = result.autoScanEnabled;
//         console.log('⚙️ Settings loaded - AutoScan:', autoScanEnabled);
//     } catch (error) {
//         console.error('Error loading settings:', error);
//     }
// }

// async function loadRecentScans() {
//     try {
//         const result = await chrome.storage.sync.get({ recentScans: [] });
//         recentScans = result.recentScans.slice(-5);
//         console.log('📚 Recent scans loaded:', recentScans.length);
//     } catch (error) {
//         console.error('Error loading recent scans:', error);
//     }
// }

// function setupEventListeners() {
//     console.log('🔗 Setting up event listeners...');
    
//     document.getElementById('scanCurrentPage').addEventListener('click', scanCurrentPage);
//     document.getElementById('toggleAutoScan').addEventListener('click', toggleAutoScan);
    
//     // Listen for scan completion messages from content script
//     chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
//         console.log('📨 Popup received message:', request.action);
        
//         if (request.action === "scanCompleted") {
//             handleScanCompleted(request);
//         }
        
//         sendResponse({ received: true });
//     });
// }

// async function scanCurrentPage() {
//     if (isScanning) {
//         console.log('⏳ Scan already in progress...');
//         return;
//     }

//     console.log('🖱️ Scan Current Page clicked');
//     isScanning = true;
//     updateScanButton(true);
    
//     try {
//         const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
//         console.log('📑 Current tab:', tab.url);
        
//         if (!tab.url.startsWith('http')) {
//             showStatus('❌ Cannot scan this type of page', 'warning');
//             isScanning = false;
//             updateScanButton(false);
//             return;
//         }
        
//         showStatus('🔍 Scanning current page...', 'scanning');
//         showProgressBar(true);
//         startProgressAnimation();
        
//         console.log('📤 Sending scan request to content script...');
//         const response = await chrome.tabs.sendMessage(tab.id, { 
//             action: "scanCurrentPage" 
//         });
        
//         console.log('✅ Scan started:', response);
        
//     } catch (error) {
//         console.error('❌ Error starting scan:', error);
//         showStatus('❌ Error: Could not scan this page', 'danger');
//         showProgressBar(false);
//         isScanning = false;
//         updateScanButton(false);
//     }
// }

// async function toggleAutoScan() {
//     console.log('🔄 Toggling Auto Scan...');
//     autoScanEnabled = !autoScanEnabled;
    
//     try {
//         await chrome.storage.sync.set({ autoScanEnabled: autoScanEnabled });
        
//         // If enabling auto-scan, scan current page
//         if (autoScanEnabled) {
//             const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
//             if (tab.url && tab.url.startsWith('http')) {
//                 console.log('🚀 Auto-scan enabled, scanning current page...');
//                 await chrome.tabs.sendMessage(tab.id, { 
//                     action: "autoScanPage" 
//                 });
//             }
//         }
        
//         updateUI();
//         console.log('✅ Auto-scan toggled:', autoScanEnabled);
        
//     } catch (error) {
//         console.error('Error toggling auto-scan:', error);
//         autoScanEnabled = !autoScanEnabled; // Revert on error
//     }
// }

// function handleScanCompleted(request) {
//     console.log('🎊 Scan completed:', request.result);
//     isScanning = false;
//     updateScanButton(false);
    
//     const result = request.result;
//     const isAutoScan = request.is_auto_scan;
    
//     // Add to recent scans
//     recentScans.unshift({
//         url: result.url,
//         domain: result.domain,
//         is_phishing: result.is_phishing,
//         confidence: result.confidence,
//         risk_level: result.risk_level,
//         timestamp: request.timestamp,
//         is_auto_scan: isAutoScan
//     });
    
//     // Keep only last 5 scans
//     recentScans = recentScans.slice(0, 5);
    
//     // Save to storage
//     chrome.storage.sync.set({ recentScans: recentScans });
    
//     // Update UI
//     updateRecentScans();
//     showScanResult(result, isAutoScan);
//     showProgressBar(false);
// }

// function showScanResult(result, isAutoScan) {
//     const statusClass = result.is_phishing ? 'danger' : 'safe';
//     const statusIcon = result.is_phishing ? '🚨' : '✅';
//     const scanType = isAutoScan ? 'Auto-scan' : 'Manual scan';
    
//     const statusHTML = `
//         ${statusIcon} <strong>${scanType} Complete</strong><br>
//         <span style="font-size: 12px;">
//             ${result.domain} - ${result.is_phishing ? 'PHISHING DETECTED' : 'SAFE'} (${result.confidence}% confidence)<br>
//             ${result.reasons.join(', ')}
//         </span>
//     `;
    
//     showStatus(statusHTML, statusClass);
//     console.log('📊 Result displayed:', result);
// }

// function showStatus(message, type = '') {
//     const statusElement = document.getElementById('statusContent');
//     statusElement.innerHTML = message;
//     statusElement.className = `status-content ${type}`;
// }

// function showProgressBar(show) {
//     const progressBar = document.getElementById('progressBar');
//     progressBar.classList.toggle('hidden', !show);
// }

// function updateProgress(percent) {
//     const progressFill = document.getElementById('progressFill');
//     progressFill.style.width = percent + '%';
// }

// function startProgressAnimation() {
//     let progress = 10;
//     const interval = setInterval(() => {
//         progress += 2;
//         updateProgress(progress);
        
//         if (progress >= 90) {
//             clearInterval(interval);
//         }
//     }, 200);
// }

// function updateScanButton(scanning) {
//     const scanBtn = document.getElementById('scanCurrentPage');
//     if (scanning) {
//         scanBtn.innerHTML = '⏳ Scanning...';
//         scanBtn.disabled = true;
//     } else {
//         scanBtn.innerHTML = '🔍 Scan Current Page';
//         scanBtn.disabled = false;
//     }
// }

// function updateUI() {
//     const autoScanBtn = document.getElementById('toggleAutoScan');
    
//     if (autoScanEnabled) {
//         autoScanBtn.textContent = '⚡ Auto Scan: ON';
//         autoScanBtn.classList.remove('off');
//         showStatus('✅ Auto-scanning enabled<br><span style="font-size: 11px;">Pages will be scanned automatically</span>', 'safe');
//     } else {
//         autoScanBtn.textContent = '⚡ Auto Scan: OFF';
//         autoScanBtn.classList.add('off');
//         showStatus('⏸️ Auto-scanning disabled<br><span style="font-size: 11px;">Click "Scan Current Page" for manual scans</span>');
//     }
    
//     updateRecentScans();
// }

// function updateRecentScans() {
//     const recentScansElement = document.getElementById('recentScans');
    
//     if (recentScans.length === 0) {
//         recentScansElement.innerHTML = `
//             <div class="result-item">
//                 <div class="result-url">No scans yet</div>
//                 <div class="result-status">Scan a page to see results</div>
//             </div>
//         `;
//         return;
//     }
    
//     recentScansElement.innerHTML = recentScans.map(scan => {
//         const statusClass = scan.is_phishing ? 'danger' : 'safe';
//         const statusIcon = scan.is_phishing ? '🚨' : '✅';
//         const scanType = scan.is_auto_scan ? 'Auto' : 'Manual';
//         const shortUrl = scan.url.length > 40 ? scan.url.substring(0, 40) + '...' : scan.url;
        
//         return `
//             <div class="result-item ${statusClass}">
//                 <div class="result-url" title="${scan.url}">${shortUrl}</div>
//                 <div class="result-status">
//                     ${statusIcon} ${scanType} - ${scan.is_phishing ? 'Phishing' : 'Safe'} (${scan.confidence}%)
//                 </div>
//             </div>
//         `;
//     }).join('');
// }

// // Update status when popup opens
// setInterval(updateUI, 1000);

// popup.js - Enhanced with persistent UI and close handling
console.log('🛡️ Phishing Protector Popup loaded');

let autoScanEnabled = false;
let recentScans = [];
let isScanning = false;
let currentResult = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM ready, initializing popup...');
    initializePopup();
});

async function initializePopup() {
    await loadSettings();
    await loadRecentScans();
    setupEventListeners();
    updateUI();
    console.log('🎉 Popup initialized');
}

async function loadSettings() {
    try {
        const result = await chrome.storage.sync.get({ autoScanEnabled: false });
        autoScanEnabled = result.autoScanEnabled;
        console.log('⚙️ Settings loaded - AutoScan:', autoScanEnabled);
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

async function loadRecentScans() {
    try {
        const result = await chrome.storage.sync.get({ recentScans: [] });
        recentScans = result.recentScans.slice(-5);
        console.log('📚 Recent scans loaded:', recentScans.length);
    } catch (error) {
        console.error('Error loading recent scans:', error);
    }
}

function setupEventListeners() {
    console.log('🔗 Setting up event listeners...');
    
    // Scan button
    document.getElementById('scanCurrentPage').addEventListener('click', scanCurrentPage);
    
    // Auto scan toggle
    document.getElementById('toggleAutoScan').addEventListener('click', toggleAutoScan);
    
    // Close button
    document.getElementById('closeBtn').addEventListener('click', closePopup);
    
    // ESC key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePopup();
        }
    });
    
    // Listen for scan completion messages from content script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        console.log('📨 Popup received message:', request.action);
        
        if (request.action === "scanCompleted") {
            handleScanCompleted(request);
        }
        
        sendResponse({ received: true });
    });
}

function closePopup() {
    console.log('❌ Closing popup...');
    window.close();
}

async function scanCurrentPage() {
    if (isScanning) {
        console.log('⏳ Scan already in progress...');
        return;
    }

    console.log('🖱️ Scan Current Page clicked');
    isScanning = true;
    updateScanButton(true);
    
    // Hide current result when starting new scan
    hideCurrentResult();
    
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        console.log('📑 Current tab:', tab.url);
        
        if (!tab.url.startsWith('http')) {
            showStatus('❌ Cannot scan this type of page', 'warning');
            isScanning = false;
            updateScanButton(false);
            return;
        }
        
        showStatus('🔍 Scanning current page...', 'scanning');
        showProgressBar(true);
        startProgressAnimation();
        
        console.log('📤 Sending scan request to content script...');
        const response = await chrome.tabs.sendMessage(tab.id, { 
            action: "scanCurrentPage" 
        });
        
        console.log('✅ Scan started:', response);
        
    } catch (error) {
        console.error('❌ Error starting scan:', error);
        showStatus('❌ Error: Could not scan this page', 'danger');
        showProgressBar(false);
        isScanning = false;
        updateScanButton(false);
    }
}

async function toggleAutoScan() {
    console.log('🔄 Toggling Auto Scan...');
    autoScanEnabled = !autoScanEnabled;
    
    try {
        await chrome.storage.sync.set({ autoScanEnabled: autoScanEnabled });
        
        // If enabling auto-scan, scan current page
        if (autoScanEnabled && currentResult) {
            // If we have a current result, move it to recent scans
            moveCurrentResultToRecent();
        }
        
        if (autoScanEnabled) {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab.url && tab.url.startsWith('http')) {
                console.log('🚀 Auto-scan enabled, scanning current page...');
                await chrome.tabs.sendMessage(tab.id, { 
                    action: "autoScanPage" 
                });
            }
        }
        
        updateUI();
        console.log('✅ Auto-scan toggled:', autoScanEnabled);
        
    } catch (error) {
        console.error('Error toggling auto-scan:', error);
        autoScanEnabled = !autoScanEnabled; // Revert on error
    }
}

function handleScanCompleted(request) {
    console.log('🎊 Scan completed:', request.result);
    isScanning = false;
    updateScanButton(false);
    
    const result = request.result;
    const isAutoScan = request.is_auto_scan;
    
    // Store as current result
    currentResult = {
        ...result,
        timestamp: request.timestamp,
        is_auto_scan: isAutoScan
    };
    
    // Show current result
    showCurrentResult(result, isAutoScan);
    
    // If auto-scan, also add to recent scans
    if (isAutoScan) {
        addToRecentScans(result, request.timestamp, isAutoScan);
    }
    
    showProgressBar(false);
    showStatus('✅ Scan complete!', 'safe');
}

function showCurrentResult(result, isAutoScan) {
    const currentResultElement = document.getElementById('currentResult');
    const currentResultContent = document.getElementById('currentResultContent');
    
    const statusClass = result.is_phishing ? 'danger' : 'safe';
    const statusIcon = result.is_phishing ? '🚨' : '✅';
    const scanType = isAutoScan ? 'Auto-scan' : 'Manual scan';
    
    // Build reasons HTML
    const reasonsHTML = result.reasons && result.reasons.length > 0 
        ? `<div class="reasons-list"><ul>${result.reasons.map(reason => `<li>• ${reason}</li>`).join('')}</ul></div>`
        : '<div style="font-size: 11px; color: #666; margin-top: 8px;">No specific reasons provided</div>';
    
    currentResultContent.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 16px;">${statusIcon}</span>
            <strong style="font-size: 14px;">${result.is_phishing ? 'PHISHING DETECTED' : 'SAFE'}</strong>
        </div>
        <div style="font-size: 12px; margin-bottom: 8px;">
            <strong>${result.domain}</strong> - ${scanType}<br>
            Confidence: <strong>${result.confidence}%</strong>
        </div>
        ${reasonsHTML}
        <div style="margin-top: 10px; font-size: 10px; color: #666;">
            Model: ${result.model_type || 'ML Analysis'}
        </div>
    `;
    
    currentResultContent.className = `current-result ${statusClass}`;
    currentResultElement.classList.remove('hidden');
}

function hideCurrentResult() {
    document.getElementById('currentResult').classList.add('hidden');
}

function moveCurrentResultToRecent() {
    if (currentResult) {
        addToRecentScans(currentResult, currentResult.timestamp, currentResult.is_auto_scan);
        currentResult = null;
        hideCurrentResult();
    }
}

function addToRecentScans(result, timestamp, isAutoScan) {
    // Add to recent scans
    recentScans.unshift({
        url: result.url,
        domain: result.domain,
        is_phishing: result.is_phishing,
        confidence: result.confidence,
        risk_level: result.risk_level,
        timestamp: timestamp,
        is_auto_scan: isAutoScan
    });
    
    // Keep only last 5 scans
    recentScans = recentScans.slice(0, 5);
    
    // Save to storage
    chrome.storage.sync.set({ recentScans: recentScans });
    
    // Update UI
    updateRecentScans();
}

function showStatus(message, type = '') {
    const statusElement = document.getElementById('statusContent');
    statusElement.innerHTML = message;
    statusElement.className = `status-content ${type}`;
}

function showProgressBar(show) {
    const progressBar = document.getElementById('progressBar');
    progressBar.classList.toggle('hidden', !show);
}

function updateProgress(percent) {
    const progressFill = document.getElementById('progressFill');
    progressFill.style.width = percent + '%';
}

function startProgressAnimation() {
    let progress = 10;
    const interval = setInterval(() => {
        progress += 2;
        updateProgress(progress);
        
        if (progress >= 90) {
            clearInterval(interval);
        }
    }, 200);
}

function updateScanButton(scanning) {
    const scanBtn = document.getElementById('scanCurrentPage');
    if (scanning) {
        scanBtn.innerHTML = '⏳ Scanning...';
        scanBtn.disabled = true;
    } else {
        scanBtn.innerHTML = '🔍 Scan Current Page';
        scanBtn.disabled = false;
    }
}

function updateUI() {
    const autoScanBtn = document.getElementById('toggleAutoScan');
    
    if (autoScanEnabled) {
        autoScanBtn.textContent = '⚡ Auto Scan: ON';
        autoScanBtn.classList.remove('off');
        if (!currentResult) {
            showStatus('✅ Auto-scanning enabled<br><span style="font-size: 11px;">Pages will be scanned automatically</span>', 'safe');
        }
    } else {
        autoScanBtn.textContent = '⚡ Auto Scan: OFF';
        autoScanBtn.classList.add('off');
        if (!currentResult) {
            showStatus('⏸️ Auto-scanning disabled<br><span style="font-size: 11px;">Click "Scan Current Page" for manual scans</span>');
        }
    }
    
    updateRecentScans();
}

function updateRecentScans() {
    const recentScansElement = document.getElementById('recentScans');
    
    if (recentScans.length === 0) {
        recentScansElement.innerHTML = `
            <div class="result-item">
                <div class="result-url">No scans yet</div>
                <div class="result-status">Scan a page to see results</div>
            </div>
        `;
        return;
    }
    
    recentScansElement.innerHTML = recentScans.map(scan => {
        const statusClass = scan.is_phishing ? 'danger' : 'safe';
        const statusIcon = scan.is_phishing ? '🚨' : '✅';
        const scanType = scan.is_auto_scan ? 'Auto' : 'Manual';
        const shortUrl = scan.url.length > 40 ? scan.url.substring(0, 40) + '...' : scan.url;
        
        return `
            <div class="result-item ${statusClass}">
                <div class="result-url" title="${scan.url}">${shortUrl}</div>
                <div class="result-status">
                    ${statusIcon} ${scanType} - ${scan.is_phishing ? 'Phishing' : 'Safe'} (${scan.confidence}%)
                </div>
            </div>
        `;
    }).join('');
}

// Update status when popup opens
setInterval(updateUI, 1000);