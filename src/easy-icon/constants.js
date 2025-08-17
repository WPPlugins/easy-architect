export const UNITS_ICON_SIZE = [
    { value: 'px', label: 'px', default: 40 },
    { value: 'em', label: 'em', default: 2.5 },
    { value: 'rem', label: 'rem', default: 2.5 },
    { value: 'vh', label: 'vh', default: 4 },
    { value: 'vw', label: 'vw', default: 4 },
];

export const UNITS_ICON_GAP = [
    { value: 'px', label: 'px', default: 4 },
    { value: 'em', label: 'em', default: 0.25 },
    { value: 'rem', label: 'rem', default: 0.25 },
    { value: 'ch', label: 'ch', default: 0.5 },
];

export const UNITS_STROKE_WIDTH = [
    { value: 'px', label: 'px', default: 1 }
];

export const UNITS_ICON_SIZE_RANGE_CONTROL = {
    px: { min: 10, max: 200, step: 2 },
    em: { min: 0.5, max: 12, step: 0.25 },
    rem: { min: 0.5, max: 12, step: 0.25 },
    vh: { min: 1, max: 20, step: 0.5 },
    vw: { min: 1, max: 20, step: 0.5 },
};

export const UNITS_ICON_GAP_RANGE_CONTROL = {
    px: { min: 0, max: 50, step: 1 },
    em: { min: 0, max: 3, step: 0.125 },
    rem: { min: 0, max: 3, step: 0.125 },
    ch: { min: 0, max: 2, step: 0.25 },
};

export const UNITS_STROKE_WIDTH_RANGE_CONTROL = {
    px: { min: 0, max: 10, step: 0.1 }
};

// Meta field constraints - used for both default controls and meta connections
export const META_FIELD_CONSTRAINTS = {
    curvature: { min: -10, max: 10, step: 0.05 },
    repeat: { min: 0, max: 100, step: 1 },
    partialFill: { min: 0, max: 10, step: 0.1 }
};
