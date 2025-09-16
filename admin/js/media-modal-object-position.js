document.addEventListener('DOMContentLoaded', () => {
    let dragging = null;
    let dragOffset = { x: 0, y: 0 }; // Store offset from mouse to crosshair center
    let currentX = 50;
    let currentY = 50;
    
    // Cache DOM elements per wrapper
    const wrapperCache = new WeakMap();
    
    function getElements(wrapper) {
        if (!wrapperCache.has(wrapper)) {
            const elements = {
                cross: wrapper.querySelector('.eaar-crosshair'),
                input: wrapper.querySelector('input[type="hidden"]'),
                img: wrapper.querySelector('img'),
                readout: wrapper.parentElement.querySelector('.eaar-position-readout')
            };
            
            wrapperCache.set(wrapper, elements);
        }
        return wrapperCache.get(wrapper);
    }

    function updateVisuals(wrapper, x, y) {
        const { cross, readout } = getElements(wrapper);

        cross.style.left = x + '%';
        cross.style.top = y + '%';

        const value = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
        if (readout) {
            readout.textContent = value;
        }
    }

    function savePosition(wrapper, x, y) {
        const { input } = getElements(wrapper);
        const value = `${x.toFixed(2)}% ${y.toFixed(2)}%`;
        input.value = value;
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function calculatePosition(wrapper, clientX, clientY) {
        const { img } = getElements(wrapper);
        const rect = img.getBoundingClientRect();

        let x = ((clientX - rect.left) / rect.width * 100);
        let y = ((clientY - rect.top) / rect.height * 100);
        
        x = Math.min(100, Math.max(0, x));
        y = Math.min(100, Math.max(0, y));

        return { x, y };
    }

    document.body.addEventListener('mousedown', (e) => {
        const cross = e.target.closest('.eaar-crosshair');
        if (!cross) return;

        dragging = cross.closest('.eaar-object-position-field');
        cross.style.cursor = 'grabbing';

        // Calculate offset from mouse to crosshair center
        const crossRect = cross.getBoundingClientRect();
        const crossCenterX = crossRect.left + crossRect.width / 2;
        const crossCenterY = crossRect.top + crossRect.height / 2;

        dragOffset.x = e.clientX - crossCenterX;
        dragOffset.y = e.clientY - crossCenterY;
        e.preventDefault();
    });

    document.body.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        
        // Adjust mouse position by the offset to get crosshair center position
        const adjustedX = e.clientX - dragOffset.x;
        const adjustedY = e.clientY - dragOffset.y;
        
        const pos = calculatePosition(dragging, adjustedX, adjustedY);
        currentX = pos.x;
        currentY = pos.y;
        updateVisuals(dragging, currentX, currentY);
        e.preventDefault();
    });

    document.body.addEventListener('mouseup', () => {
        if (dragging) {
            savePosition(dragging, currentX, currentY);
            const { cross } = getElements(dragging);
            cross.style.cursor = 'grab';
        }
        dragging = null;
        dragOffset = { x: 0, y: 0 };
    });

    // Reset button
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('.eaar-reset-btn');
        if (!btn) return;

        const wrapper = btn.closest('.compat-field-eaar_object_position').querySelector('.eaar-object-position-field');
        if (wrapper) {
            currentX = 50;
            currentY = 50;
            updateVisuals(wrapper, currentX, currentY);
            savePosition(wrapper, currentX, currentY);
        }
    });
});
