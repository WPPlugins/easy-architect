document.addEventListener('DOMContentLoaded', function() {
    const tbody = document.querySelector('.wp-list-table tbody');
    let draggingEle;   // The row currently being dragged
    let placeholder;   // The placeholder row
    let previousOrder = []; // Track the order before drag

    if (!tbody) return;

    // Make each row draggable and set up drag events
    tbody.querySelectorAll('tr.draggable-row').forEach(row => {
        row.draggable = true;

        // When drag starts
        row.addEventListener('dragstart', function(e) {
            draggingEle = row;
            // Store the current order
            previousOrder = Array.from(tbody.querySelectorAll('tr.draggable-row'))
                .map(tr => tr.dataset.id);

            // Create a placeholder row with the same height and column count
            placeholder = document.createElement('tr');
            placeholder.className = 'placeholder';
            placeholder.style.height = `${row.offsetHeight}px`;
            for (let i = 0; i < row.children.length; i++) {
                placeholder.appendChild(document.createElement('td'));
            }
            // Insert placeholder after the dragged row
            row.parentNode.insertBefore(placeholder, row.nextSibling);
            // Hide the original row after drag image is set
            setTimeout(() => {
                row.style.display = 'none';
            }, 0);
        });

        // When drag ends
        row.addEventListener('dragend', function(e) {
            // Show the original row and replace the placeholder with it
            row.style.display = '';
            placeholder.parentNode.replaceChild(row, placeholder);

            // Collect all row IDs in their new order
            const ids = Array.from(tbody.querySelectorAll('tr.draggable-row'))
                .map(tr => tr.dataset.id);

            // Only send if the order changed
            if (ids.join(',') !== previousOrder.join(',')) {
                fetch('/wp-json/eaar/v1/meta-order', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-WP-Nonce': EAAR_LOCALIZE.rest_nonce
                    },
                    body: JSON.stringify({ order: ids })
                });
            }

            // Reset state
            draggingEle = null;
            placeholder = null;
            previousOrder = [];
        });
    });

    // Handle dragover to move the placeholder
    tbody.addEventListener('dragover', function(e) {
        e.preventDefault();
        if (!draggingEle) return;

        // Find the row currently being hovered over
        const overRow = e.target.closest('tr');
        if (!overRow || overRow === placeholder) return;

        // Move the placeholder before or after the hovered row as needed
        if (overRow.previousSibling === placeholder) {
            tbody.insertBefore(placeholder, overRow.nextSibling);
        } else {
            tbody.insertBefore(placeholder, overRow);
        }
    });
});
