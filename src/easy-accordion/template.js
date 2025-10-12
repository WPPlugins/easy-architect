import { __ } from '@wordpress/i18n';

export const TEMPLATE = [
    [
        'core/group',
        {
            metadata: { name: 'Accordion', eaarType: 'accordion' },
            style: {
                spacing: { blockGap: '0' },
                border: { radius: '5px' },
            },
            layout: { type: 'default' },
        },
        [
            [
                'core/group',
                {
                    metadata: { name: 'Header' },
                    className: 'header',
                    style: {
                        color: { background: 'var:preset|color|accent-1' },
                        spacing: {
                            padding: {
                                top: 'var:preset|spacing|20',
                                bottom: 'var:preset|spacing|20',
                                left: 'var:preset|spacing|30',
                                right: 'var:preset|spacing|30',
                            },
                        },
                        border: {
                            radius: {
                                topLeft: '5px',
                                topRight: '5px',
                                bottomLeft: '0px',
                                bottomRight: '0px',
                            },
                        },
                    },
                    layout: {
                        type: 'flex',
                        orientation: 'horizontal',
                        justifyContent: 'space-between',
                        verticalAlignment: 'center',
                        flexWrap: 'nowrap',
                    },
                },
                [
                    [
                        'core/group',
                        { layout: { type: 'flex', flexWrap: 'nowrap' } },
                        [
                            [
                                'easy-architect/easy-glyph',
                                {
                                    glyph: '#',
                                    className: 'icon',
                                    style: {
                                        color: { background: '#ffffffd0' },
                                        spacing: {
                                            padding: {
                                                top: 'var:preset|spacing|20',
                                                bottom: 'var:preset|spacing|20',
                                                right: 'var:preset|spacing|20',
                                                left: 'var:preset|spacing|20',
                                            },
                                        },
                                        border: { radius: '10px' },
                                        typography: { lineHeight: '1' },
                                    },
                                    fontSize: 'xx-large',
                                },
                            ],
                            [
                                'core/group',
                                {
                                    style: { spacing: { blockGap: '0' } },
                                    layout: {
                                        type: 'flex',
                                        orientation: 'vertical',
                                    },
                                },
                                [
                                    [
                                        'core/paragraph',
                                        {
                                            placeholder: 'Heading',
                                            style: {
                                                typography: {
                                                    letterSpacing: '2px',
                                                    textTransform: 'uppercase',
                                                },
                                            },
                                        },
                                    ],
                                ],
                            ],
                        ],
                    ],
                    [
                        'easy-architect/easy-glyph',
                        {
                            glyph: '>',
                            className: 'toggle',
                            style: {
                                typography: { lineHeight: '1' },
                            },
                            fontSize: 'xx-large',
                        },
                    ],
                ],
            ],
            [
                'core/group',
                {
                    metadata: { name: 'Panel' },
                    className: 'panel',
                    style: {
                        border: {
                            radius: { bottomLeft: '5px', bottomRight: '5px' },
                            right: { width: '1px', color: 'var:preset|color|contrast' },
                            bottom: { width: '1px', color: 'var:preset|color|contrast' },
                            left: { width: '1px', color: 'var:preset|color|contrast' },
                        },
                        spacing: {
                            padding: {
                                top: 'var:preset|spacing|30',
                                bottom: 'var:preset|spacing|30',
                                left: 'var:preset|spacing|30',
                                right: 'var:preset|spacing|30',
                            },
                        },
                    },
                    layout: { type: 'default' },
                },
                [
                    ['core/heading', { placeholder: 'Heading' }],
                    ['core/paragraph', {
                        placeholder: __(
                            'To create an accordion where only one panel opens at a time, duplicate the accordion group block. If you’d like several panels to stay open, add another Easy Accordion block below.',
                            'easy-architect'
                        )
                    }],
                ],
            ],
        ],
    ],
];
