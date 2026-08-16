export const FORM_TEMPLATE = [
    [
        'core/group',
        {
            style: { layout: { selfStretch: 'fit', flexSize: null } },
            layout: { type: 'flex', flexWrap: 'wrap', justifyContent: 'left' },
        },
        [
            [
                'easy-architect/easy-form-field',
                {
                    style: { spacing: { blockGap: '0' }, layout: { selfStretch: 'fill', flexSize: null } },
                    layout: { type: 'flex', orientation: 'vertical', justifyContent: 'stretch' },
                },
                [
                    [
                        'easy-architect/easy-form-label',
                        { content: 'First Name', fieldId: 'field-4', required: true },
                    ],
                    [
                        'easy-architect/easy-form-input',
                        { fieldId: 'field-4', label: 'First Name', required: true },
                    ],
                ],
            ],
            [
                'easy-architect/easy-form-field',
                {
                    style: { spacing: { blockGap: '0' }, layout: { selfStretch: 'fill', flexSize: null } },
                    layout: { type: 'flex', orientation: 'vertical', justifyContent: 'stretch' },
                },
                [
                    [
                        'easy-architect/easy-form-label',
                        { content: 'Last Name', fieldId: 'field-5', required: true },
                    ],
                    [
                        'easy-architect/easy-form-input',
                        { fieldId: 'field-5', label: 'Last Name', required: true },
                    ],
                ],
            ],
        ],
    ],
    [
        'easy-architect/easy-form-field',
        {
            style: { spacing: { blockGap: '0' } },
            layout: { type: 'flex', orientation: 'vertical', justifyContent: 'stretch' },
        },
        [
            [
                'easy-architect/easy-form-label',
                { content: 'Email Address', fieldId: 'field-2', required: true },
            ],
            [
                'easy-architect/easy-form-input',
                { inputType: 'email', fieldId: 'field-2', label: 'Email Address', required: true },
            ],
        ],
    ],
    [
        'easy-architect/easy-form-field',
        {
            style: { spacing: { blockGap: '0' } },
            layout: { type: 'flex', orientation: 'vertical', justifyContent: 'stretch' },
        },
        [
            [
                'easy-architect/easy-form-label',
                { content: 'Message', fieldId: 'field-3', required: true },
            ],
            [
                'easy-architect/easy-form-input',
                { inputType: 'textarea', fieldId: 'field-3', label: 'Message', required: true },
            ],
        ],
    ],
    [
        'core/group',
        {
            layout: { type: 'flex', flexWrap: 'nowrap', justifyContent: 'space-between' },
        },
        [
            [
                'easy-architect/easy-form-input',
                { inputType: 'submit', fieldId: 'submit-9', label: 'submit' },
            ],
            [
                'core/paragraph',
                { fontSize: 'small', content: '<br>* required' },
            ],
        ],
    ],
];