document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const form = document.getElementById('utmForm');
    const resetBtn = document.getElementById('resetBtn');
    const copyBtn = document.getElementById('copyBtn');
    const historyBtn = document.getElementById('historyBtn');
    const exportBtn = document.getElementById('exportBtn');
    const copyStatus = document.getElementById('copyStatus');
    
    // Form elements
    const websiteUrl = document.getElementById('websiteUrl');
    const campaignSource = document.getElementById('campaignSource');
    const campaignMedium = document.getElementById('campaignMedium');
    const campaignName = document.getElementById('campaignName');
    const campaignTerm = document.getElementById('campaignTerm');
    const campaignContent = document.getElementById('campaignContent');
    
    // Preview elements
    const previewBaseUrl = document.getElementById('previewBaseUrl');
    const previewParams = document.getElementById('previewParams');
    const summarySource = document.getElementById('summarySource');
    const summaryMedium = document.getElementById('summaryMedium');
    const summaryName = document.getElementById('summaryName');
    const summaryParams = document.getElementById('summaryParams');
    const fullUrl = document.getElementById('fullUrl');
    const urlLength = document.getElementById('urlLength');
    const trackingParams = document.getElementById('trackingParams');
    const generatedTime = document.getElementById('generatedTime');
    
    // History storage
    let campaignHistory = JSON.parse(localStorage.getItem('utmHistory')) || [];
    
    // Function to update the preview
    function updatePreview() {
        // Get base URL
        let baseUrl = websiteUrl.value.trim();
        if (!baseUrl) baseUrl = 'https://mywebsite.com';
        
        // Build UTM parameters
        const params = new URLSearchParams();
        
        // Add required parameters
        params.append('utm_source', campaignSource.value);
        params.append('utm_medium', campaignMedium.value);
        params.append('utm_campaign', campaignName.value.replace(/\s+/g, '_'));
        
        // Add optional parameters if they have values
        if (campaignTerm.value.trim()) {
            params.append('utm_term', campaignTerm.value.trim().replace(/\s+/g, '+'));
        }
        
        if (campaignContent.value.trim()) {
            params.append('utm_content', campaignContent.value.trim().replace(/\s+/g, '_'));
        }
        
        // Create the full URL
        const paramString = params.toString();
        const fullURL = `${baseUrl}${paramString ? '?' + paramString : ''}`;
        
        // Update preview
        previewBaseUrl.textContent = baseUrl;
        
        // Update summary cards
        summarySource.textContent = campaignSource.value;
        summaryMedium.textContent = campaignMedium.value;
        summaryName.textContent = campaignName.value.replace(/\s+/g, '_');
        
        // Calculate used parameters
        const usedParams = 3 + (campaignTerm.value.trim() ? 1 : 0) + (campaignContent.value.trim() ? 1 : 0);
        summaryParams.textContent = `${usedParams}/5`;
        
        // Update campaign details
        fullUrl.textContent = fullURL;
        urlLength.textContent = `${fullURL.length} characters`;
        
        // Update tracking parameters list
        const paramList = ['utm_source', 'utm_medium', 'utm_campaign'];
        if (campaignTerm.value.trim()) paramList.push('utm_term');
        if (campaignContent.value.trim()) paramList.push('utm_content');
        trackingParams.textContent = paramList.join(', ');
        
        // Update generated time
        const now = new Date();
        generatedTime.textContent = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        // Highlight parameters in preview
        highlightUTMParameters(paramString);
        
        return fullURL;
    }
    
    // Function to highlight UTM parameters
    function highlightUTMParameters(paramString) {
        const params = new URLSearchParams(paramString);
        let highlightedHTML = '';
        
        params.forEach((value, key) => {
            let displayValue = value;
            let cssClass = '';
            
            if (key === 'utm_source') {
                cssClass = 'utm-source';
                displayValue = `utm_source=${value}`;
            } else if (key === 'utm_medium') {
                cssClass = 'utm-medium';
                displayValue = `utm_medium=${value}`;
            } else if (key === 'utm_campaign') {
                cssClass = 'utm-campaign';
                displayValue = `utm_campaign=${value}`;
            } else if (key === 'utm_term') {
                cssClass = 'utm-term';
                displayValue = `utm_term=${value}`;
            } else if (key === 'utm_content') {
                cssClass = 'utm-content';
                displayValue = `utm_content=${value}`;
            }
            
            highlightedHTML += `<span class="param-highlight ${cssClass}">${displayValue}</span>`;
        });
        
        // Join with ampersands
        previewParams.innerHTML = '?' + highlightedHTML.split('</span>').join('</span>&');
    }
    
    // Function to reset the form
    function resetForm() {
        form.reset();
        websiteUrl.value = 'https://mywebsite.com';
        campaignName.value = 'Summer_Sale_2023';
        updatePreview();
        
        // Show reset confirmation
        showCopyStatus('Form reset successfully!', 'success');
    }
    
    // Function to copy URL to clipboard
    async function copyToClipboard() {
        const url = fullUrl.textContent;
        try {
            await navigator.clipboard.writeText(url);
            showCopyStatus('URL copied to clipboard!', 'success');
            
            // Add to history
            addToHistory(url);
        } catch (err) {
            showCopyStatus('Failed to copy. Try again.', 'error');
            console.error('Failed to copy: ', err);
        }
    }
    
    // Function to show copy status
    function showCopyStatus(message, type) {
        copyStatus.textContent = message;
        copyStatus.className = 'copy-status show';
        
        if (type === 'success') {
            copyStatus.style.color = 'var(--secondary)';
        } else if (type === 'error') {
            copyStatus.style.color = 'var(--danger)';
        }
        
        // Hide status after 3 seconds
        setTimeout(() => {
            copyStatus.className = 'copy-status';
        }, 3000);
    }
    
    // Function to add URL to history
    function addToHistory(url) {
        const campaignData = {
            url: url,
            source: campaignSource.value,
            medium: campaignMedium.value,
            name: campaignName.value,
            timestamp: new Date().toISOString()
        };
        
        campaignHistory.unshift(campaignData);
        
        // Keep only last 10 items
        if (campaignHistory.length > 10) {
            campaignHistory = campaignHistory.slice(0, 10);
        }
        
        // Save to localStorage
        localStorage.setItem('utmHistory', JSON.stringify(campaignHistory));
    }
    
    // Function to show history
    function showHistory() {
        if (campaignHistory.length === 0) {
            alert('No campaign history found. Generate some UTM URLs first!');
            return;
        }
        
        let historyText = 'Recent Campaign URLs:\n\n';
        campaignHistory.forEach((item, index) => {
            const date = new Date(item.timestamp).toLocaleString();
            historyText += `${index + 1}. ${item.name}\n`;
            historyText += `   Source: ${item.source}, Medium: ${item.medium}\n`;
            historyText += `   URL: ${item.url}\n`;
            historyText += `   Created: ${date}\n\n`;
        });
        
        alert(historyText);
    }
    
    // Function to export campaign data
    function exportCampaign() {
        const campaignData = {
            websiteUrl: websiteUrl.value,
            source: campaignSource.value,
            medium: campaignMedium.value,
            campaignName: campaignName.value,
            term: campaignTerm.value,
            content: campaignContent.value,
            generatedUrl: fullUrl.textContent,
            generatedAt: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(campaignData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        // Create download link
        const downloadLink = document.createElement('a');
        downloadLink.download = `utm-campaign-${campaignName.value.replace(/\s+/g, '_')}.json`;
        downloadLink.href = URL.createObjectURL(dataBlob);
        downloadLink.click();
        
        showCopyStatus('Campaign exported successfully!', 'success');
    }
    
    // Event listeners for form changes
    websiteUrl.addEventListener('input', updatePreview);
    campaignSource.addEventListener('change', updatePreview);
    campaignMedium.addEventListener('change', updatePreview);
    campaignName.addEventListener('input', updatePreview);
    campaignTerm.addEventListener('input', updatePreview);
    campaignContent.addEventListener('input', updatePreview);
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        updatePreview();
        
        // Show success message
        showCopyStatus('UTM URL generated successfully!', 'success');
    });
    
    // Button event listeners
    resetBtn.addEventListener('click', resetForm);
    copyBtn.addEventListener('click', copyToClipboard);
    historyBtn.addEventListener('click', showHistory);
    exportBtn.addEventListener('click', exportCampaign);
    
    // Initialize the preview
    updatePreview();
});
