const fixedContainers = document.querySelectorAll('.wp-block-easy-architect-easy-buttons.is-style-fixed-bottom');

fixedContainers.forEach(container => {
    const raw = container.dataset.showAfter;
    // if undefined, default to 30%
    const showAfter = raw !== undefined ? parseInt(raw, 10) : 30;

    // Clamp between 0-100
    const showAfterClamped = Number.isFinite(showAfter) ? Math.max(0, Math.min(100, showAfter)) : 30;

    // Hide initially if not set to always show
    if (showAfterClamped > 0) {
        container.style.opacity = '0';
        container.style.transition = 'opacity 0.3s ease';
        container.style.pointerEvents = 'none';
    } else {
        container.style.opacity = '1';
        container.style.pointerEvents = '';
    }

    // Show/hide based on scroll position
    const toggleVisibility = () => {
        if (showAfterClamped === 0) {
            container.style.opacity = '1';
            container.style.pointerEvents = '';
            return;
        }

        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - doc.clientHeight;

        if (maxScroll <= 0) {
            container.style.opacity = '1';
            container.style.pointerEvents = '';
            return;
        }

        // Map 0-100% directly to maxScroll
        const threshold = maxScroll * (showAfterClamped / 100);
        const scrolled = window.scrollY || window.pageYOffset || doc.scrollTop;

        if (scrolled >= threshold) {
            container.style.opacity = '1';
            container.style.pointerEvents = '';
        } else {
            container.style.opacity = '0';
            container.style.pointerEvents = 'none';
        }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();
});