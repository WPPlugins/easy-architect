/**
 * Frontend JavaScript for Easy YouTube Embed block
 * 
 * Handles DSGVO/GDPR-compliant YouTube video loading:
 * - Shows thumbnail and privacy notice by default
 * - Loads actual video from YouTube only after user consent (click/keyboard)
 * - Uses youtube-nocookie.com domain for enhanced privacy
 * 
 * @package EasyEmbed
 */

(function() {
    'use strict';
    
    // Global registry for loaded video players
    if (typeof window.easyYouTubeEmbedPlayers === 'undefined') {
        window.easyYouTubeEmbedPlayers = new Map();
    }
    
    /**
     * Load and play YouTube video after user consent
     * 
     * @param {HTMLElement} wrapper - The video wrapper element containing data attributes
     */
    function loadVideo(wrapper) {
        if (!wrapper) return;
        
        const videoId = wrapper.dataset.videoId;
        const playerId = wrapper.dataset.playerId;
        const rel = wrapper.dataset.rel || '0';
        const startTime = parseInt(wrapper.dataset.startTime, 10) || 0;
        
        if (!videoId || !playerId) return;
        
        // Build YouTube URL with privacy-enhanced domain and parameters
        const params = new URLSearchParams({
            autoplay: '1',  // Start playing immediately after load
            rel: rel        // Related videos behavior
        });
        
        // Add start time if specified
        if (startTime > 0) {
            params.set('start', startTime.toString());
        }
        
        // Create iframe element for YouTube player
        const iframe = document.createElement('iframe');
        iframe.id = playerId;
        iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
        iframe.width = '560';
        iframe.height = '315';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;';
        iframe.title = 'YouTube video player';
        
        // Replace thumbnail with iframe
        const embedInner = wrapper.querySelector('.easy-youtube-embed-inner');
        if (embedInner) {
            embedInner.innerHTML = '';
            embedInner.appendChild(iframe);
        } else {
            // Fallback if inner wrapper not found
            wrapper.innerHTML = '';
            wrapper.appendChild(iframe);
        }
        
        // Store reference for potential future use
        window.easyYouTubeEmbedPlayers.set(playerId, iframe);
    }
    
    /**
     * Handle play button clicks
     */
    function handlePlayClick(event) {
        const button = event.target.closest('.easy-youtube-embed-play-button');
        if (!button) return;
        
        const wrapper = button.closest('.wp-block-easy-architect-easy-youtube-embed');
        if (wrapper) {
            event.preventDefault();
            loadVideo(wrapper);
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
        
        const button = event.target.closest('.easy-youtube-embed-play-button');
        if (!button) return;
        
        event.preventDefault();
        const wrapper = button.closest('.wp-block-easy-architect-easy-youtube-embed');
        if (wrapper) {
            loadVideo(wrapper);
        }
    }
    
    // Initialize event listeners on page load
    document.addEventListener('click', handlePlayClick);
    document.addEventListener('keydown', handleKeyPress);
    
})();
