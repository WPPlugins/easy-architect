/**
 * EAAR Delete Confirmation Handler
 *
 * Handles delete confirmation modals for EAAR items with AJAX processing.
 * Intercepts delete links and bulk actions to show confirmation dialogs.
 *
 * @since 1.0.0
 */
document.addEventListener('DOMContentLoaded', function() {

    function init() {
        document.querySelectorAll('.row-actions .delete a').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const deleteData = parseDeleteLink(link.href);
                if (deleteData.itemId) {
                    showDeleteModal(deleteData.itemType, [deleteData.itemId]);
                }
            });
        });
    
        const select = document.querySelector('.bulkactions select');
        const button = document.querySelector('.bulkactions input[name="bulk_action"]');
        if (select && button) {
            button.addEventListener('click', (e) => {
                if (select.value === 'delete') {
                    e.preventDefault();
                    const bulkDeleteForm = button.closest('form');
                    const bulkData = parseBulkDeleteForm(bulkDeleteForm);
                    if (bulkData.itemType && bulkData.itemIds.length > 0) {
                        showDeleteModal(bulkData.itemType, bulkData.itemIds);
                    }
                }
            });
        }
    }

    /**
     * Parse delete link URL to extract item type and ID.
     *
     * @param {string} href - The delete link URL
     * @returns {Object} Object containing itemType and itemId
     */
    function parseDeleteLink(href) {
        const url = new URL(href);
        const params = url.searchParams;
        
        return {
            itemType: params.has('meta_id') ? 'meta' : 'post_type',
            itemId: parseInt(params.get('meta_id') || params.get('post_type_id'))
        };
    }

    /**
     * Parse bulk delete form to extract item type and selected IDs.
     *
     * @param {HTMLFormElement} form - The bulk action form
     * @returns {Object} Object containing itemType and itemIds array
     */
    function parseBulkDeleteForm(form) {
        const itemIds = [];
        const checkboxes = form.querySelectorAll('input[name="item[]"]:checked');
        
        checkboxes.forEach(checkbox => {
            const id = parseInt(checkbox.value);
            itemIds.push(id);
        });
        
        // Determine item type from current page URL
        const currentUrl = window.location.href;
        let itemType = '';
        
        // Look for patterns that end with _meta_menu or _post_type_menu
        if (currentUrl.includes('_meta_menu')) {
            itemType = 'meta';
        } else if (currentUrl.includes('_post_type_menu')) {
            itemType = 'post_type';
        }
        
        return { itemType, itemIds };
    }

    /**
     * Display delete confirmation modal.
     * 
     * Creates and shows a jQuery UI dialog with delete options,
     * allowing user to choose whether to keep or delete associated data.
     *
     * @param {string} itemType - Type of item ('meta' or 'post_type')
     * @param {Array} itemIds - Array of item IDs to delete
     */
    function showDeleteModal(itemType, itemIds) {
        const isMultiple = itemIds.length > 1;
        const modalConfig = createModalConfig(isMultiple, itemIds.length);
        const modalElement = createModalElement(modalConfig.message);
        
        // Initialize jQuery UI dialog
        jQuery(modalElement).dialog({
            title: modalConfig.title,
            modal: true,
            width: 400,
            resizable: false,
            buttons: createModalButtons(itemType, itemIds, modalElement),
            close: () => modalElement.remove()
        });
    }

    /**
     * Create modal configuration based on item count.
     *
     * @param {boolean} isMultiple - Whether multiple items are being deleted
     * @param {number} count - Number of items to delete
     * @returns {Object} Modal configuration with title and message
     */
    function createModalConfig(isMultiple, count) {
        const i18n = eaar_delete_vars.i18n;
        
        return {
            title: isMultiple ? i18n.delete_items : i18n.delete_item,
            message: isMultiple 
                ? i18n.confirm_delete_multiple.replace('%d', count)
                : i18n.confirm_delete_single
        };
    }

    /**
     * Create modal HTML element with form controls.
     *
     * @param {string} message - The confirmation message to display
     * @returns {HTMLElement} The modal div element
     */
    function createModalElement(message) {
        const i18n = eaar_delete_vars.i18n;
        
        const modalHtml = `
            <div class="eaar-delete-modal">
                <p>${message}</p>
                <label>
                    <input type="radio" name="keep_data" value="1" checked> 
                    ${i18n.keep_data_recommended}
                </label>
                <label>
                    <input type="radio" name="keep_data" value="0"> 
                    ${i18n.delete_permanently}
                </label>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHtml;
        document.body.appendChild(modalDiv);
        
        return modalDiv;
    }

    /**
     * Create modal button configuration for jQuery UI dialog.
     *
     * @param {string} itemType - Type of item being deleted
     * @param {Array} itemIds - Array of item IDs
     * @param {HTMLElement} modalElement - The modal element
     * @returns {Object} Button configuration object
     */
    function createModalButtons(itemType, itemIds, modalElement) {
        const i18n = eaar_delete_vars.i18n;
        
        return {
            [i18n.delete_button]: function() {
                const keepDataRadio = modalElement.querySelector('input[name="keep_data"]:checked');
                const keepData = keepDataRadio ? keepDataRadio.value === '1' : true;
                processDeleteRequest(itemType, itemIds, keepData, modalElement);
            },
            [i18n.cancel_button]: function() {
                jQuery(this).dialog('close');
                modalElement.remove();
            }
        };
    }

    /**
     * Process delete request via AJAX.
     * 
     * Sends delete request to WordPress backend and handles response,
     * including success, error, and network failure scenarios.
     *
     * @param {string} itemType - Type of item being deleted
     * @param {Array} itemIds - Array of item IDs to delete
     * @param {boolean} keepData - Whether to preserve associated data
     * @param {HTMLElement} modalElement - The modal element to close
     */
    function processDeleteRequest(itemType, itemIds, keepData, modalElement) {
        // Build form data manually to handle arrays properly
        const formData = new FormData();
        formData.append('action', 'eaar_delete_items');
        formData.append('item_type', itemType);
        formData.append('keep_data', keepData ? 1 : 0);
        formData.append('nonce', eaar_delete_vars.nonce);
        
        // Add each item ID separately so PHP receives it as an array
        itemIds.forEach(id => {
            formData.append('item_ids[]', id);
        });

        fetch(eaar_delete_vars.ajaxurl, {
            method: 'POST',
            body: formData  // Use FormData instead of URLSearchParams
        })
        .then(response => response.text())
        .then(text => handleDeleteResponse(text, modalElement))
        .catch(error => handleDeleteError(error, modalElement));
    }

    /**
     * Handle AJAX response from delete request.
     *
     * @param {string} responseText - Raw response text from server
     * @param {HTMLElement} modalElement - Modal element to close
     */
    function handleDeleteResponse(responseText, modalElement) {
        try {
            const data = JSON.parse(responseText);
            closeModal(modalElement);
            
            if (data.success) {
                location.reload();
            } else {
                showErrorAlert(data.data || eaar_delete_vars.i18n.unknown_error);
            }
        } catch (e) {
            const truncatedResponse = responseText.substring(0, 200);
            showErrorAlert(eaar_delete_vars.i18n.invalid_response + truncatedResponse);
            closeModal(modalElement);
        }
    }

    /**
     * Handle AJAX request errors.
     *
     * @param {Error} error - The error object from fetch
     * @param {HTMLElement} modalElement - Modal element to close
     */
    function handleDeleteError(error, modalElement) {
        showErrorAlert(eaar_delete_vars.i18n.network_error);
        closeModal(modalElement);
    }

    /**
     * Close modal dialog and remove element.
     *
     * @param {HTMLElement} modalElement - Modal element to close
     */
    function closeModal(modalElement) {
        jQuery(modalElement).dialog('close');
        modalElement.remove();
    }

    /**
     * Display error message to user.
     *
     * @param {string} message - Error message to display
     */
    function showErrorAlert(message) {
        alert(eaar_delete_vars.i18n.error_prefix + message);
    }

    // Initialize the delete confirmation system
    init();
});
