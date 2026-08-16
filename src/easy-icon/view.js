const { __, sprintf } = wp.i18n;

/**
 * RatingBlock class
 * Handles all rating UI and logic for a single rating block instance.
 */
class RatingBlock {
    // === Private fields ===
    #block;
    #wrapper;
    #button;
    #buttonText;
    #buttonValue;
    #displayText;
    #uniqueId;
    #postId;
    #instanceId;
    #ratingValue;
    #partialColor;
    #fillColor;
    #displayFormat;
    #repeat;
    #viewRatingValue;
    #hasRated;
    #bBox;
    #lock;
    #boundEventHandlers;

    /**
     * Create a RatingBlock instance.
     * @param {HTMLElement} block - The root element for this rating block.
     */
    constructor(block) {
        // --- Element references ---
        this.#block = block;
        this.#wrapper = block.querySelector('.easy-icon-wrapper');
        this.#button = block.querySelector('.easy-icon-rate-button');
        this.#buttonText = block.querySelector('.easy-icon-rate-button-text');
        this.#buttonValue = block.querySelector('.easy-icon-rate-button-value');
        this.#displayText = block.querySelector('.easy-icon-display-text');

        // --- Data attributes ---
        this.#uniqueId = block.dataset.uniqueId;
        this.#postId = block.dataset.postId;
        this.#instanceId = block.dataset.instanceId;
        this.#ratingValue = parseFloat(block.dataset.ratingValue || '0');
        this.#partialColor = block.dataset.partialColor;
        this.#fillColor = block.dataset.fillColor;
        this.#displayFormat = block.dataset.displayFormat;
        this.#repeat = block.dataset.repeat;

        // --- State ---
        this.#viewRatingValue = '5';
        this.#hasRated = false;
        this.#bBox = null;
        this.#lock = false;
        this.#boundEventHandlers = [];

        // --- Init ---
        this.#initEvents();
    }

    /**
     * Initialize all event listeners for this block.
     * Handles desktop and mobile input, button clicks, and lock logic.
     * @private
     */
    #initEvents() {
        // Desktop: mouse events
        this.#wrapper.addEventListener('mousedown', (event) => {
            if (this.#lock || this.#hasRated) return;
            this.#activateRating(event);
            this.#addEventListener(document, 'mousedown', this.#handleButtonClickAndClickAway);
            this.#addEventListener(document, 'mousemove', this.#adjustRating);
            this.#addEventListener(document, 'mouseup', this.#removeEventListeners, ['mousemove', 'mouseup']);
        });

        // Mobile: touch events
        this.#wrapper.addEventListener('touchstart', (event) => {
            if (this.#lock || this.#hasRated) return;
            this.#activateRating(event);
            this.#addEventListener(document, 'touchstart', this.#handleButtonClickAndClickAway);
            this.#addEventListener(document, 'touchmove', this.#adjustRating);
            this.#addEventListener(document, 'touchend', this.#removeEventListeners, ['touchmove', 'touchend']);
        });

        // Listen for lock/unlock from other blocks
        document.addEventListener('ratingstart', (event) => {
            if (event.target !== this.#block) {
                this.#lock = true;
            }
        });
        document.addEventListener('ratingend', (event) => {
            if (event.target !== this.#block) {
                this.#lock = false;
            } else {
                this.#removeEventListeners(['mousedown', 'touchstart']);
            }
        });
    }

    /**
     * Handles both button click and click-away logic.
     * @private
     */
    #handleButtonClickAndClickAway(event) {
        // If the rate button was clicked
        if (event.target.closest('.easy-icon-rate-button') === this.#button) {
            this.#rateMeButtonClick(event);
        } else {
            // If clicked outside the icon wrapper, treat as click-away
            if (event.target.closest('.easy-icon-wrapper') !== this.#wrapper) {
                this.#showRateMeButton(__('Clicked Away!', 'easy-architect'), 'sad', false);
                this.#animateToRating(this.#viewRatingValue, this.#ratingValue);
            }
        }
    }

    /**
     * Helper to add and track event listeners for cleanup.
     * @param {HTMLElement|Window|Document} element - The element to attach the event to.
     * @param {string} event - The event type.
     * @param {Function} callback - The event handler.
     * @private
     */
    #addEventListener(element, event, callback, ...args) {
        const handler = callback.bind(this, ...args);
        this.#boundEventHandlers.push({ element, event, handler });
        element.addEventListener(event, handler);
    }

    /**
     * Remove tracked event listeners for the given event types.
     * @param {string[]} events - Array of event types to remove.
     * @private
     */
    #removeEventListeners(events) {
        this.#boundEventHandlers = this.#boundEventHandlers.filter(item => {
            if (Array.isArray(events) && events.includes(item.event)) {
                item.element.removeEventListener(item.event, item.handler);
                return false; // Remove from array
            }
            return true; // Keep in array
        });
    }

    /**
     * Start rating mode: show button, lock other blocks, and prepare for drag/touch.
     * @param {Event} event
     * @private
     */
    #activateRating(event) {
        if (this.#lock || this.#hasRated) return;
        this.#block.dispatchEvent(new CustomEvent('ratingstart', { bubbles: true }));
        event.preventDefault();
        this.#bBox = this.#wrapper.getBoundingClientRect();
        if (this.#button && this.#button.contains(event.target)) return;
        this.#showRateMeButton(__('Rate me!', 'easy-architect'));
    }

    /**
     * Adjust the rating preview as the user drags or moves.
     * @param {Event} event
     * @private
     */
    #adjustRating(event) {
        const clientX = (event.touches === undefined) ? event.clientX : event.touches[0].clientX;
        const rawFraction = (clientX - this.#bBox.x) / this.#bBox.width;
        const fraction = Math.min(Math.max(rawFraction, 0), 1);
        const length = this.#wrapper.children.length;
        const rating = (fraction * length).toFixed(1);
        if (this.#buttonValue) this.#buttonValue.textContent = rating;
        this.#updateIcons(rating);
    }

    /**
     * Handle click on the "Rate Me" button: send rating and animate.
     * @param {Event} event
     * @private
     */
    #rateMeButtonClick(event) {
        event.preventDefault();
        this.#hasRated = true;
        this.#sendRating(this.#viewRatingValue);
    }

    /**
     * Show the "Rate Me" button with a message and optional animation.
     * @param {string} message
     * @param {'happy'|'sad'} [mode='happy']
     * @param {boolean} [persistent=true]
     * @private
     */
    #showRateMeButton(message, mode = 'happy', persistent = true) {
        if (!this.#buttonText) return;
        this.#buttonText.textContent = message;
        this.#button.classList.remove('hiding-happy', 'hiding-sad');
        this.#button.style.display = 'block';
        if (!persistent) {
            setTimeout(() => {
                this.#button.classList.add(mode === 'sad' ? 'hiding-sad' : 'hiding-happy');
                setTimeout(() => {
                    this.#button.style.display = 'none';
                    this.#button.classList.remove('hiding-happy', 'hiding-sad');
                }, 2000);
                this.#block.dispatchEvent(new CustomEvent('ratingend', { bubbles: true }));
            }, 1000);
        }
    }

    /**
     * Update the icon fills based on the current rating value.
     * @param {number|string} rating
     * @private
     */
    #updateIcons(rating) {
        this.#viewRatingValue = rating;
        rating = parseFloat(rating);
        const children = this.#wrapper.children;
        const percentage = parseInt(Math.round((rating % 1) * 10)).toString() + '0';
        const whole = Math.floor(rating);
        for (let index = 0; index < children.length; index++) {
            let color = this.#fillColor;
            if (index < whole) {
                color = this.#partialColor;
            } else if (index == whole) {
                color = (percentage == 0) ? this.#fillColor : `url(#partialFill-${percentage}-${this.#uniqueId})`;
            }
            const useEl = children[index].querySelector('use');
            if (useEl && useEl.getAttribute('fill') !== color) {
                useEl.setAttribute('fill', color);
            }
        }
    }

    /**
     * Send the rating to the server via AJAX.
     * @param {number|string} rating
     * @private
     */
    #sendRating(rating) {
        fetch('/wp-json/eaar/v1/rate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ post_id: this.#postId, instance_id: this.#instanceId, rating })
        })
        .then(res => {
            if (!res.ok) throw new Error('Network response was not ok');
            return res.json();
        })
        .then(response => {
            if (response.success) {
                this.#ratingValue = response.rating;
                this.#animateToRating(this.#viewRatingValue, this.#ratingValue);
                this.#showRateMeButton(__('Thank you!', 'easy-architect'), 'happy', false);
                if (this.#displayText) this.#displayText.textContent = sprintf(this.#displayFormat, this.#ratingValue, this.#repeat);
            } else {
                this.#animateToRating(this.#viewRatingValue, this.#ratingValue);
                this.#showRateMeButton(response.message || __('Unknown error!', 'easy-architect'), 'sad', false);
            }
        })
        .catch((error) => {
            // Log for debugging - only visible in browser console
            console.error('Easy Architect: Rating submission failed', error);
            
            this.#animateToRating(this.#viewRatingValue, this.#ratingValue);
            this.#showRateMeButton(__('Unknown error!', 'easy-architect'), 'sad', false);
            this.#hasRated = false;
        });
    }

    /**
     * Animate the icons from the current rating to the new rating.
     * @param {number|string} current
     * @param {number|string} target
     * @private
     */
    #animateToRating(current, target) {
        current = parseFloat(current);
        target = parseFloat(target);
        if (isNaN(current)) current = 0;
        const steps = 20;
        const duration = 400;
        const stepTime = duration / steps;
        const diff = target - current;
        if (diff === 0) return;
        let frame = 0;
        const animate = () => {
            frame++;
            const value = current + (diff * (frame / steps));
            this.#updateIcons(value.toFixed(1));
            if (frame < steps) {
                setTimeout(animate, stepTime);
            } else {
                this.#updateIcons(target.toFixed(1));
            }
        };
        setTimeout(animate, 1000);
    }
}

// === Instantiate for all blocks on DOMContentLoaded ===
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.wp-block-easy-architect-easy-icon').forEach(block => {
        if (block.dataset.enableRating === '1') {
            new RatingBlock(block);
        }
    });
});
