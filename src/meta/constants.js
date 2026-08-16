/**
 * Easy Architect - Meta Field Constants
 * Simplified constraints - only for what actually needs them
 */

/**
 * Default constraints for field types that actually need them
 */
export const DEFAULT_TYPE_CONSTRAINTS = {
    number: {
        min: 0,
        max: 100,
        step: 0.1
    },
    unit: {
        min: 0,
        max: 100,
        step: 1,
        units: [
            { value: 'px', label: 'px' },
            { value: '%', label: '%' },
            { value: 'em', label: 'em' },
            { value: 'rem', label: 'rem' }
        ]
    }
};

/**
 * Get default constraints for field types that need them
 */
export const getDefaultConstraints = (fieldType) => {
    return DEFAULT_TYPE_CONSTRAINTS[fieldType] || {};
};

/**
 * Supported field types for meta connections
 */
export const SUPPORTED_FIELD_TYPES = Object.keys(DEFAULT_TYPE_CONSTRAINTS);

/**
 * Component mapping for field types
 * Maps field types to their corresponding UI components
 */
export const FIELD_TYPE_COMPONENTS = {
    number: 'EasyNumberControl',
    text: 'EasyTextControl',
    datetime: 'EasyDateTimeControl',
    image: 'EasyImageControl',
    unit: 'EasyUnitControl'
};