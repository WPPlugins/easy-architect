import { createReduxStore, register } from '@wordpress/data';

const STORE_KEY = 'easy-architect/meta-fields';

const DEFAULT_STATE = {
    metaFields: [],
    availableTypes: [],
};

function reducer(state = DEFAULT_STATE, action) {
    switch (action.type) {
        case 'SET_META_FIELDS':
            return { ...state, metaFields: action.metaFields };
        case 'SET_AVAILABLE_TYPES':
            return { ...state, availableTypes: action.availableTypes };
        default:
            return state;
    }
}

const actions = {
    setMetaFields(metaFields) {
        return {
            type: 'SET_META_FIELDS',
            metaFields,
        };
    },
    setAvailableTypes(availableTypes) {
        return {
            type: 'SET_AVAILABLE_TYPES',
            availableTypes,
        };
    },
};

const selectors = {
    getMetaFields(state) {
        return state.metaFields;
    },
    getAvailableTypes(state) {
        return state.availableTypes;
    },
};

const store = createReduxStore(STORE_KEY, {
    reducer,
    actions,
    selectors,
});

register(store);

export { STORE_KEY };