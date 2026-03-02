console.log('Senhas Background Worker Initialized');

chrome.runtime.onInstalled.addListener(() => {
    console.log('Senhas Extension Installed');
});
