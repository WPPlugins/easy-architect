import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, RangeControl, Button } from '@wordpress/components';
import { dispatch } from '@wordpress/data';
import { plus } from '@wordpress/icons';

import './editor.scss';

const TEMPLATE = [
    [
        'easy-architect/button',
        {
            style: {
                color: {
                    background: '#000'
                },
                spacing: {
                    padding: {
                        top: 'var:preset|spacing|20',
                        bottom: 'var:preset|spacing|20',
                        left: 'var:preset|spacing|30',
                        right: 'var:preset|spacing|30'
                    },
                    blockGap: 'var:preset|spacing|20'
                },
                border: {
                    radius: '50px'
                }
            }
        }
    ]
];

const CustomAppender = ({ rootClientId }) => {
    const insertStyledButton = () => {
        dispatch('core/block-editor').insertBlocks(
            wp.blocks.createBlock(...TEMPLATE[0]),
            undefined,
            rootClientId
        );
    };
    
    return (
        <Button
            className="block-editor-inserter__toggle is-next-40px-default-size"
            icon={plus}
            label={__('Add Button', 'easy-architect')}
            onClick={insertStyledButton}
        />
    );
};

export default function Edit({ attributes, setAttributes, clientId }) {
    const { showAfter, className } = attributes;
    const isFixedBottom = className && className.includes('is-style-fixed-bottom');
    
    const blockProps = useBlockProps();
    const innerBlocksProps = useInnerBlocksProps(blockProps, {
        allowedBlocks: ['easy-architect/button'],
        template: TEMPLATE,
        orientation: 'horizontal',
        renderAppender: () => <CustomAppender rootClientId={clientId} />
    });

    // Generate help text based on value
    const getHelpText = () => {
        if (showAfter === 0) {
            return __('Button bar always visible', 'easy-architect');
        }
        if (showAfter === 100) {
            return __('Show only when scrolled to bottom', 'easy-architect');
        }
        return __(`Show after scrolling ${showAfter}% of page`, 'easy-architect');
    };

    return (
        <>
            {isFixedBottom && (
                <InspectorControls>
                    <PanelBody title={__('Visibility Settings', 'easy-architect')}>
                        <RangeControl
                            __nextHasNoMarginBottom
                            __next40pxDefaultSize
                            label={__('Show after scrolling', 'easy-architect')}
                            value={showAfter}
                            onChange={(value) => setAttributes({ showAfter: value })}
                            min={0}
                            max={100}
                            step={5}
                            help={getHelpText()}
                        />
                    </PanelBody>
                </InspectorControls>
            )}
            <div {...innerBlocksProps} />
        </>
    );
}