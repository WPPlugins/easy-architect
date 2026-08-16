/**
 * Easy Lightbox Plugin - Public JavaScript
 * ----------------------------------------
 * Provides a responsive lightbox gallery for images.
 * Handles navigation, slider, and UI controls for image viewing.
 * 
 * @file        lightbox.js
 * @author      Jürgen Müller
 * @copyright   (c) 2025 Jürgen Müller
 * @license     GPL-2.0-or-later
 * @version     1.0.0
 */

/**
 * Lightbox class
 * Manages the lightbox UI, navigation, and image slider.
 */
class Lightbox {
    // Private properties
    #candidateImages;
    #slidesCount;
    #index;
    #isShowUI;
    #isMobile;
    #lightbox;
    #slider;
    #sliderArray;
    #dots;
    #dotsArray;
    #imagesArray;
    #navigation;
    #buttons;
    #boundEventHandlers;
    #prevScrollLeft;
    #isDragging;
    #dragCoords;
    #lock;

    /**
     * Create a Lightbox instance.
     * @param {NodeList} candidateImages - NodeList of figure elements to include in the lightbox.
     */
    constructor(candidateImages) {
        if (!candidateImages || candidateImages.length === 0) {
            console.warn('Easy Lightbox: No candidate images provided');
            return;
        }

        this.#candidateImages = candidateImages;
        this.#slidesCount = candidateImages.length;
        this.#index = 0;
        this.#isShowUI = candidateImages.length > 1 && window.matchMedia("(min-width: 768px)").matches;
        this.#isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        this.#imagesArray = [];
        this.#boundEventHandlers = [];
        this.#prevScrollLeft = 0;
        this.#isDragging = false;
        this.#init();
    }

    /**
     * Initialize all lightbox components and event listeners.
     * @private
     */
    #init() {
        this.#initNavigation();
        this.#initSlider();
        this.#initLightbox();
        this.#addEventListenerCandidates();
    }

    /**
     * Create dot navigation elements for the slider (desktop only).
     * @private
     */
    #initDots() {
        this.#dots = document.createElement('div');
        this.#dots.classList.add('dots', 'horizontal-hide');
        for (let index = 0; index < this.#slidesCount; index++) {
            const dot = document.createElement("span");
            dot.classList.add('dot');
            this.#dots.appendChild(dot);
        }
        this.#dotsArray = Array.from(this.#dots.children);
    }

    /**
     * Create navigation buttons (left, right, exit).
     * Show only exit button if only one image.
     * @private
     */
    #initButtons() {
        const cssClasses = ['exit', 'left', 'right'];
        const ariaLabels = window.EAAR_EASY_LIGHTBOX_LOCALIZE?.ariaLabels || {};
        this.#buttons = document.createElement('div');
        this.#buttons.classList.add('buttons');
        let length = this.#isShowUI ? 3 : 1;
        for (let index = 0; index < length; index++) {
            const button = document.createElement("button");
            const cls = cssClasses[index];
            button.classList.add(cls);
            if (ariaLabels[cls]) {
                button.setAttribute('aria-label', ariaLabels[cls]);
            }
            this.#buttons.appendChild(button);
        }
    }

    /**
     * Initialize navigation UI (dots and buttons).
     * @private
     */
    #initNavigation() {
        this.#navigation = document.createElement("div");
        this.#navigation.classList.add('slider-nav');
        this.#initDots();
        this.#initButtons();
        this.#navigation.appendChild(this.#dots);
        this.#navigation.appendChild(this.#buttons);
    }

    /**
     * Initialize the image slider.
     * Creates slides for each candidate image with proper attribute cleanup.
     * @private
     */
    #initSlider() {
        this.#slider = document.createElement('div');
        this.#slider.classList.add('slider', 'horizontal-hide');
        this.#candidateImages.forEach((candidate) => {
            const slide = document.createElement("div");
            slide.classList.add('slide');

            const imageWrap = document.createElement("div");
            imageWrap.classList.add('image-wrap');

            const spinner = document.createElement("span");
            spinner.classList.add('loading');
            
            this.#loadImage(candidate, spinner);
            
            imageWrap.appendChild(spinner);
            slide.appendChild(imageWrap);
            this.#slider.appendChild(slide);
        });
        this.#sliderArray = Array.from(this.#slider.children);
    }

    /**
     * Load an image into the lightbox slide, replacing the spinner when loaded.
     * @param {HTMLElement} element - The original image container.
     * @param {HTMLElement} spinner - The spinner element to replace.
     * @private
     */
    #loadImage(element, spinner) {
        const candidateImage = element.querySelector('img');
        const caption = this.#getCaption(element);
        const image = document.createElement("img");
        this.#imagesArray.push(image);
        if (candidateImage.hasAttribute('srcset')) {
            image.srcset = candidateImage.srcset;
            image.sizes = "100vw";
        }
        image.alt = candidateImage.alt;
        image.decoding = 'async';
        image.src = candidateImage.src;

        image.addEventListener('load', (e) => {
            this.#adjustSize(e.target);
            if (spinner.isConnected) {
                spinner.replaceWith(image, caption ?? '');
            }
        });

        image.addEventListener('error', () => {
            image.src = EAAR_EASY_LIGHTBOX_LOCALIZE?.fallbackImage || '';
        });
    }

    /**
     * Adjusts the image size to fit within the viewport, preserving aspect ratio.
     * @param {HTMLImageElement} image
     * @private
     */
    #adjustSize(image) {
        const windowW = window.innerWidth;
        const windowH = window.innerHeight;
        // Try to use natural size, fallback to current size if not available, fallback to 1
        const imgW = image.naturalWidth || image.width || 1;
        const imgH = image.naturalHeight || image.height || 1;

        const scale = Math.min(windowW / imgW, windowH / imgH);

        image.width = Math.round(imgW * scale);
        image.height = Math.round(imgH * scale);
    }
    
    /**
     * Adjusts all image sizes in the slider to match their respective images' aspect ratios and widths.
     * Iterates through all loaded images and applies #adjustSize to each.
     * @private
     */
    #adjustSizes() {
        this.#imagesArray.forEach((item) => {
            this.#adjustSize(item);
        });
    }

    /**
     * Repeatedly adjusts all image sizes for a few frames to ensure correct sizing on iOS/Safari.
     * @param {number} [times=3] - Number of animation frames to repeat.
     * @private
     */
    #adjustSizesRepeated(times = 3) {
        let count = 0;
        const repeat = () => {
            this.#adjustSizes();
            count++;
            if (count < times) {
                requestAnimationFrame(repeat);
            }
        };
        requestAnimationFrame(repeat);
    }

    /**
     * Get the caption element from a candidate image container.
     * @param {HTMLElement} element - The image container element.
     * @returns {HTMLElement|null} The caption element or null if not found.
     * @private
     */
    #getCaption(element) {
        // Get lightbox data from JSON attribute
        const lightboxData = element.dataset.lightbox ? JSON.parse(element.dataset.lightbox) : null;
        
        if (!lightboxData || !lightboxData.caption) {
            return null;
        }

        const caption = document.createElement("span");
        caption.classList.add('caption', ...lightboxData.alignment.split(' '));
        caption.textContent = lightboxData.caption;
        return caption;
    }

    /**
     * Create and insert the lightbox section into the DOM.
     * @private
     */
    #initLightbox() {
        this.#lightbox = document.createElement("section");
        this.#lightbox.classList.add('easy-lightbox', 'hidden');
        const wrapper = document.createElement("div");
        wrapper.classList.add('slider-wrapper');
        wrapper.appendChild(this.#slider);
        wrapper.appendChild(this.#navigation);
        this.#lightbox.appendChild(wrapper);
        document.body.insertBefore(this.#lightbox, document.body.firstChild);
    }

    /**
     * Open the lightbox at a specific index.
     * @param {number} index - The index where to open.
     * @param {boolean} [fullscreen=true] - Start in fullscreen mode or "normal"-mode.
     * @private
     */
    #openLightbox(index, fullscreen = true) {
        this.#lightbox.classList.remove('hidden');
        this.#addEventListeners();
        if (fullscreen) {
            this.#requestFullscreenMode();
        }
        this.#setActive(index, 'instant');
    }

    /**
     * Close the lightbox and remove event listeners.
     * @private
     */
    #closeLightbox() {
        this.#exitFullscreenMode();
        this.#removeEventListeners();
        this.#lightbox.classList.add('hidden');
    }

    /**
     * Set up all event listeners for navigation and UI.
     * @private
     */
    #addEventListeners() {
        this.#addEventListener(this.#buttons, 'click', this.#handleBtnClick);
        this.#addEventListener(this.#slider, 'scroll', this.#handleScroll);
        this.#addEventListener(this.#dots, 'click', this.#handleDotClick);
        this.#addEventListener(window, 'resize', this.#handleResize);
        this.#addEventListener(window, 'orientationchange', this.#handleOrientationChange);
        if (!this.#isMobile) {
            this.#addEventListener(this.#slider, 'mousedown', this.#handleDragStart);
            this.#addEventListener(document, 'mousemove', this.#handleDragging);
            this.#addEventListener(document, 'mouseup', this.#handleDragEnd);
            this.#addEventListener(document, 'keydown', this.#handleKeydown);
        }
    }

    /**
     * Helper to add and track event listeners for cleanup.
     * @param {HTMLElement|Window|Document} element - The element to attach the event to.
     * @param {string} event - The event type.
     * @param {Function} callback - The event handler.
     * @param {...any} args - Additional arguments to bind to the handler.
     * @private
     */
    #addEventListener(element, event, callback, ...args) {
        const handler = callback.bind(this, ...args);
        this.#boundEventHandlers.push({ element, event, handler });
        element.addEventListener(event, handler);
    }

    /**
     * Remove all tracked event listeners.
     * @private
     */
    #removeEventListeners() {
        this.#boundEventHandlers.forEach(item => {
            item.element.removeEventListener(item.event, item.handler);
        });
        this.#boundEventHandlers = [];
    }

    /**
     * Set up event listeners for candidate images (gallery thumbnails).
     * Opens lightbox when a candidate image is clicked.
     * @private
     */
    #addEventListenerCandidates() {
        const candidates = Array.from(this.#candidateImages);
        this.#candidateImages.forEach((candidate) => {
            candidate.addEventListener('click', (e) => {
                const index = candidates.indexOf(candidate);
                this.#openLightbox(index, !e.shiftKey); // if shift is pressed → open, but don't go into fullscreen mode.
            });
        });
    }

    /**
     * Handle navigation button clicks (left, right, exit).
     * @param {Event} e - The click event.
     * @private
     */
    #handleBtnClick(e) {
        if (e.target.classList.contains('exit')) {
            this.#closeLightbox();
            return;
        } else if (e.target.classList.contains('left')) {
            this.#setActive(this.#index - 1);
        } else if (e.target.classList.contains('right')) {
            this.#setActive(this.#index + 1);
        }
    }

    /**
     * Handle dot navigation clicks.
     * @param {Event} e - The click event.
     * @private
     */
    #handleDotClick(e) {
        let index = this.#dotsArray.indexOf(e.target);
        if (index >= 0) {
            this.#setActive(index);
        }
    }

    /**
     * Handle slider scroll event.
     * Synchronizes the active dot with the current slide.
     * @param {Event} e - The scroll event.
     * @private
     */
    #handleScroll(e) {
        if (this.#lock) {
            return;
        }
        const slider = e.target;
        const slideWidth = slider.scrollWidth / this.#slidesCount;
        const scrollLeft = slider.scrollLeft;
        const distance = scrollLeft - this.#prevScrollLeft;
        this.#prevScrollLeft = scrollLeft;

        const direction = distance >= 0 ? 1 : -1;
        const index = Math.abs(Math.round((scrollLeft / slideWidth) + direction * 0.25));

        if (
            direction > 0 && index < this.#index ||
            direction < 0 && index > this.#index ||
            direction === 0 ||
            this.#index === index
        ) {
            return;
        } 
        this.#setActive(index, 'smooth', false);
    }

    /**
     * Adjust the slider position after rotation change or resize.
     * Uses repeated scrollIntoView calls to ensure correct alignment on iOS/Safari.
     * @private
     */
    #adjustIndex() {
        const slideWidth = this.#slider.scrollWidth / this.#slidesCount;
        const targetPosition = this.#index * slideWidth;
        if (this.#slider.scrollLeft !== targetPosition) {
            this.#lock = true;
            let attempts = 0;
            const maxAttempts = 10; // Tune as needed

            const tryScroll = () => {
                this.#sliderArray[this.#index].scrollIntoView({ behavior: 'instant' });
                attempts++;
                // Check if we're close enough, or try again
                const current = Math.round(this.#slider.scrollLeft);
                const target = Math.round(targetPosition);
                if (current !== target && attempts < maxAttempts) {
                    requestAnimationFrame(tryScroll);
                } else {
                    this.#lock = false;
                }
            };
            requestAnimationFrame(tryScroll);
        }
    }

    /**
     * Handle window resize.
     * Keeps active index (slide and dot) in view and adjusts sizes.
     * @private
     */
    #handleResize(e) {
        this.#adjustSizes();
        if (this.#lock) return;
        this.#adjustIndex();
    }

    /**
     * Handle window orientation change.
     * Keeps active index (slide and dot) in view.
     * @private
     */
    #handleOrientationChange(e) {
        this.#adjustSizes();
        if (this.#lock) return;
        this.#adjustIndex();
    }

    /**
     * Handle keyboard navigation (arrow keys, escape).
     * @param {KeyboardEvent} e - The keyboard event.
     * @private
     */
    #handleKeydown(e) {
        switch (e.key) {
            case 'Escape':
                this.#closeLightbox();
                break;
            case 'ArrowLeft':
                this.#buttons.querySelector('.left')?.focus();
                this.#setActive(this.#index - 1);
                break;
            case 'ArrowRight':
                this.#buttons.querySelector('.right')?.focus();
                this.#setActive(this.#index + 1);
                break;
            case 'ArrowUp':
                this.#buttons.querySelector('.exit').focus();
                break;
        }
        e.preventDefault();
    }

    /**
     * Handles 'mousedown' event for drag start.
     * @param {MouseEvent} e
     * @private
     */
    #handleDragStart(e) {
        if (e.button !== 0) {
            return;
        }
        e.preventDefault();
        this.#isDragging = true;
        this.#dragCoords = {
            X: e.clientX,
            Y: e.clientY
        };
    }

    /**
     * Handles 'mousemove' event for dragging.
     * @param {MouseEvent} e
     * @private
     */
    #handleDragging(e) {
        if (!this.#isDragging) return;

        e.preventDefault();

        const sliderWidth = this.#slider.getBoundingClientRect().width;
        const movementX = e.clientX - this.#dragCoords.X;
        const movementY = e.clientY - this.#dragCoords.Y;

        const percentageX = (movementX / sliderWidth) * 100;

        // If horizontal movement dominates
        if (Math.abs(movementX) > Math.abs(movementY)) {
            if (Math.abs(percentageX) > 1) { // Threshold: 1% of slider width
                this.#isDragging = false;

                if (percentageX > 0) {
                    this.#setActive(this.#index - 1); // drag right → previous
                } else {
                    this.#setActive(this.#index + 1); // drag left → next
                }
            }
        }
    }

    /**
     * Handles 'mouseup' event for drag end.
     * @private
     */
    #handleDragEnd() {
        this.#isDragging = false;
    }
    
    /**
     * Set active dot and optionally scroll into view.
     * @param {number} index - The index where to scroll.
     * @param {string} [behavior='smooth'] - Scroll behavior ('smooth' or 'instant').
     * @param {boolean} [scrollSlide=true] - true: scroll dot and slide into view. false: scroll only dot.
     * @private
     */
    #setActive(index, behavior = 'smooth', scrollSlide = true) {
        this.#index = Math.max(0, Math.min(index, this.#slidesCount - 1));
        this.#dotsArray.forEach(dot => { dot.classList.remove('active'); });
        this.#dotsArray[this.#index].classList.add('active');
        requestAnimationFrame(() => {
            if (scrollSlide) {
                requestAnimationFrame(() => {
                    this.#sliderArray[this.#index].scrollIntoView({ behavior: behavior });
                });
            }
            this.#dotsArray[this.#index].scrollIntoView({ behavior: behavior, inline: 'center' });
        });
    }

    /**
     * Handle fullscreen change event.
     * Closes lightbox if fullscreen is exited.
     * @private
     */
    #handleFullscreenChange() {
        if (!document.fullscreenElement) {
            this.#closeLightbox();
        }
    }

    /**
     * Request fullscreen mode for the lightbox.
     * @private
     */
    #requestFullscreenMode() {
        if (document.fullscreenEnabled) {
            this.#requestFullscreen(this.#lightbox);
            this.#addEventListener(document, 'fullscreenchange', this.#handleFullscreenChange);
        }
    }

    /**
     * Exit fullscreen mode if active.
     * @private
     */
    #exitFullscreenMode() {
        if (document.fullscreenElement) {
            this.#exitFullscreen();
        }
    }

    /**
     * Helper to request fullscreen for any element.
     * @param {HTMLElement} el - The element to make fullscreen.
     * @private
     */
    #requestFullscreen(el) {
        const fn = el.requestFullscreen
            || el.webkitRequestFullscreen
            || el.mozRequestFullScreen
            || el.msRequestFullscreen;
        if (fn) {
            requestAnimationFrame(() => {
                fn.call(el);
            });
        }
    }

    /**
     * Helper to exit fullscreen mode.
     * @private
     */
    #exitFullscreen() {
        const doc = document;
        const fn = doc.exitFullscreen
            || doc.webkitExitFullscreen
            || doc.mozCancelFullScreen
            || doc.msExitFullscreen;
        if (fn) fn.call(doc);
    }
}

// Initialize lightbox for all candidate images
const candidateImages = document.querySelectorAll('.eaar-lightbox-enabled');
if (candidateImages.length > 0) {
    new Lightbox(candidateImages);
}
