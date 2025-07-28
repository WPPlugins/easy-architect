document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.dashicon-picker-trigger').forEach(function(button) {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const modal = button.nextElementSibling;
            const list = modal.querySelector('.dashicon-picker-list');
            const inputSelector = button.getAttribute('data-input-selector');
            const input = document.querySelector(inputSelector);

            // Populate icons if needed
            if (!list.hasChildNodes()) {
                EAAR_DASHICONS_LIST.forEach(function(icon) {
                    const span = document.createElement('span');
                    span.className = 'dashicons ' + icon;
                    span.setAttribute('data-icon', icon);
                    span.setAttribute('tabindex', '0');
                    list.appendChild(span);
                });
            }

            // Toggle modal
            if (modal.style.display === 'none' || modal.style.display === '') {
                modal.style.display = 'block';
                button.textContent = 'Close';

                // --- Reset filter: show all icons when opening ---
                list.querySelectorAll('.dashicons').forEach(function(span) {
                    span.style.display = '';
                });

                // --- Add click outside listener when modal opens ---
                setTimeout(() => {
                    document.addEventListener('click', modal._outsideClickHandler = function(e) {
                        // Check if click is outside modal, button, and input
                        if (!modal.contains(e.target) && 
                            !button.contains(e.target) && 
                            (!input || !input.contains(e.target))) {
                            modal.style.display = 'none';
                            button.textContent = 'Choose Dashicon';
                            // Remove the listener
                            document.removeEventListener('click', modal._outsideClickHandler);
                        }
                    });
                }, 0);

            } else {
                modal.style.display = 'none';
                button.textContent = 'Choose Dashicon';
                // Remove outside click listener when manually closing
                if (modal._outsideClickHandler) {
                    document.removeEventListener('click', modal._outsideClickHandler);
                }
            }

            // --- Filter icons as you type in the input field ---
            if (input) {
                // Remove any previous event to avoid stacking
                input.removeEventListener('input', input._dashiconFilterHandler || (() => {}));
                input._dashiconFilterHandler = function() {
                    const val = input.value.toLowerCase();
                    list.querySelectorAll('.dashicons').forEach(function(span) {
                        if (span.getAttribute('data-icon').toLowerCase().includes(val)) {
                            span.style.display = '';
                        } else {
                            span.style.display = 'none';
                        }
                    });
                };
                input.addEventListener('input', input._dashiconFilterHandler);
            }
        });

        // Handle icon selection
        const modal = button.nextElementSibling;
        modal.addEventListener('click', function(e) {
            if (e.target.classList.contains('dashicons')) {
                const icon = e.target.getAttribute('data-icon');
                const inputSelector = button.getAttribute('data-input-selector');
                const input = document.querySelector(inputSelector);
                if (input) input.value = icon;
                modal.style.display = 'none';
                button.textContent = 'Choose Dashicon';
                // Remove outside click listener when selecting an icon
                if (modal._outsideClickHandler) {
                    document.removeEventListener('click', modal._outsideClickHandler);
                }
            }
        });
    });
});