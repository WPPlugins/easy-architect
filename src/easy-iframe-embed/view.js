/**
 * Frontend JavaScript for Easy iFrame Embed block
 * 
 * Handles DSGVO/GDPR-compliant iframe loading:
 * - Shows placeholder and privacy notice by default
 * - Loads actual iframe from external source only after user consent (click/keyboard)
 * 
 * @package EasyEmbed
 */

(function() {
    'use strict';
    
    // Global registry for loaded iframes
    if (typeof window.easyIframeEmbeds === 'undefined') {
        window.easyIframeEmbeds = new Map();
    }
    
    /**
     * Load iframe after user consent
     * 
     * @param {HTMLElement} wrapper - The embed wrapper element containing data attributes
     */
    function loadIframe(wrapper) {
        if (!wrapper) return;
        
        const embedUrl = wrapper.dataset.embedUrl;
        const playerId = wrapper.dataset.playerId;
        
        if (!embedUrl || !playerId) return;
        
        // Create iframe element
        const iframe = document.createElement('iframe');
        iframe.id = playerId;
        iframe.src = embedUrl;
        iframe.width = '560';
        iframe.height = '315';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;';
        iframe.title = 'External Content';
        
        // Replace placeholder with iframe
        const embedWrapper = wrapper.querySelector('.wp-block-embed__wrapper');
        if (embedWrapper) {
            embedWrapper.innerHTML = '';
            embedWrapper.appendChild(iframe);
        } else {
            // Fallback if wrapper not found
            wrapper.innerHTML = '';
            wrapper.appendChild(iframe);
        }
        
        // Store reference for potential future use
        window.easyIframeEmbeds.set(playerId, iframe);
    }
    
    /**
     * Handle play button clicks
     */
    function handlePlayClick(event) {
        const button = event.target.closest('.easy-iframe-load-button');
        if (!button) return;
        
        const wrapper = button.closest('.wp-block-easy-architect-easy-iframe-embed');
        if (wrapper) {
            event.preventDefault();
            loadIframe(wrapper);
        }
    }
    
    /**
     * Handle keyboard navigation (Enter/Space keys)
     * Ensures accessibility for keyboard users
     */
    function handleKeyPress(event) {
        if (event.key !== 'Enter' && event.key !== ' ') {
            return;
        }
        
        const button = event.target.closest('.easy-iframe-load-button');
        if (!button) return;
        
        event.preventDefault();
        const wrapper = button.closest('.easy-iframe-embed-wrapper');
        if (wrapper) {
            loadIframe(wrapper);
        }
    }
    
    // Initialize event listeners on page load
    document.addEventListener('click', handlePlayClick);
    document.addEventListener('keydown', handleKeyPress);
    
})();