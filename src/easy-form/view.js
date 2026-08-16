// Countdown timer before form submission is allowed
let timer = 3;
const handle = setInterval(() => {
    timer--;
    if (timer < 1) clearInterval(handle);
}, 1000);

// Handle conditions and form submission for all easy-architect
const forms = document.querySelectorAll('.wp-block-easy-architect-easy-form');
forms.forEach((form) => {

    // --- CONDITIONAL VISIBILITY ---
    const toggleVisibilityElements = form.querySelectorAll('[data-visibility-id]');
    if (toggleVisibilityElements.length > 0) {
        // Get all relevant inputs (excluding hidden and special ones)
        const inputs = form.querySelectorAll('input:not([type="hidden"]):not(#_web-swipe), select, textarea');

        toggleVisibilityElements.forEach((element) => {
            const { visibilityId, visibilityValue } = element.dataset;
            const controllingInput = inputs[parseInt(visibilityId)];
            if (!controllingInput) return;

            // For radios, get all in the group; otherwise, just the controlling input
            let relatedInputs = [controllingInput];
            if (controllingInput.type === 'radio') {
                relatedInputs = form.querySelectorAll(
                    `input[type="radio"][name="${controllingInput.name}"]`
                );
            }

            // Handler to toggle visibility based on input state
            const handleVisibility = (e) => {
                const isRadio = e.target.type === 'radio';
                const isCheckbox = e.target.type === 'checkbox';
                let matchesValue;

                if (e.target.tagName === 'SELECT' && e.target.multiple) {
                    // For multi-select, check if visibilityValue is among selected options
                    matchesValue = Array.from(e.target.selectedOptions).some(
                        (opt) => opt.value === visibilityValue
                    );
                } else {
                    matchesValue = e.target.value === visibilityValue;
                }

                let isVisible;
                if (isRadio) {
                    isVisible = e.target.checked && matchesValue;
                } else if (isCheckbox) {
                    isVisible = e.target.checked;
                } else {
                    isVisible = matchesValue;
                }
                element.style.display = isVisible ? 'initial' : 'none';

                // Only update the closest field container
                const field = element.closest('.wp-block-easy-architect-easy-form-field');
                if (field) {
                    const relevantInputs = field.querySelectorAll('input:not([type="hidden"]), select, textarea');
                    const allHidden = Array.from(relevantInputs).every(input => input.style.display === 'none');
                    field.style.display = allHidden ? 'none' : '';
                }
            };

            // Attach event listeners
            relatedInputs.forEach(input => {
                input.addEventListener('change', handleVisibility);
            });

            // Initial visibility state (in case of pre-filled forms)
            relatedInputs.forEach(input => {
                // Simulate a change event to set initial state
                handleVisibility({ target: input });
            });
        });
    }

    // --- FORM SUBMIT HANDLING ---
    const submit = form.querySelector('input[type="submit"]');
    if (!submit) return;

    submit.addEventListener('click', (e) => {
        e.preventDefault();

        const protect = form.querySelector('#_web-swipe');
        if (protect) protect.removeAttribute('required');

        const isValid = form.checkValidity();

        if (!isValid) {
            form.reportValidity(); // Show validation messages for required fields
            if (protect) protect.setAttribute('required', '');
            return; // Stop further execution if invalid
        }

        // Only submit after timer has elapsed
        if (timer === 0) {
            form.submit();
        }
    });
});

// --- SCROLL TO FORM IF "fid" PARAM IS PRESENT ---
const params = new URLSearchParams(window.location.search);
const fid = params.get("fid");
if (fid) {
    const form = document.getElementById(fid);
    if (form) {
        form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}