import { __ } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useState, useEffect } from '@wordpress/element';
import { InspectorControls } from '@wordpress/block-editor';
import {
    Panel,
    PanelBody,
    ToggleControl,
    Flex,
    FlexItem
} from '@wordpress/components';

/**
 * Higher-order component to add the "Hide Group if Meta is empty" toggle
 * to the InspectorControls of the Group block, if it contains meta fields.
 */
const withMetaControlForGroupBlock = createHigherOrderComponent((BlockEdit) => {
    return (props) => {
        if (props.name !== 'core/group') {
            return <BlockEdit key="edit" {...props} />;
        }

        // Get inner blocks of this group block.
        const { innerBlocks } = useSelect((select) => ({
            innerBlocks: select('core/block-editor').getBlocks(props.clientId),
        }), []);

        // Count how many inner blocks have a "metadata" attribute.
        const [count, setCount] = useState(0);
        useEffect(() => {
            let count = 0;
            innerBlocks.forEach((block) => {
                if (block.attributes.metadata) {
                    count++;
                }
            });
            setCount(count);
        }, [innerBlocks]);

        // If no meta fields inside, don't show the toggle.
        if (count === 0) {
            return <BlockEdit key="edit" {...props} />;
        }

        const { isMetaEmptyHide } = props.attributes;

        return (
            <>
                <BlockEdit key="edit" {...props} />
                <InspectorControls>
                    <Panel>
                        <PanelBody
                            title={__('Meta', 'easy-architect')}
                            initialOpen={true}
                        >
                            <Flex>
                                <FlexItem isBlock>
                                    <ToggleControl
                                        label={__('Hide Group if Meta is empty', 'easy-architect')}
                                        checked={isMetaEmptyHide}
                                        onChange={() => { props.setAttributes({ isMetaEmptyHide: !isMetaEmptyHide }) }}
                                        __nextHasNoMarginBottom
                                    />
                                </FlexItem>
                            </Flex>
                        </PanelBody>
                    </Panel>
                </InspectorControls>
            </>
        );
    };
}, 'withMetaControlForGroupBlock');

// Add the InspectorControls toggle to the Group block in the editor.
addFilter(
    'editor.BlockEdit',
    'easy-architect/with-meta-control-for-group-block',
    withMetaControlForGroupBlock
);
