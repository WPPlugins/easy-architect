import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InnerBlocks,
    BlockContextProvider,
} from '@wordpress/block-editor';
import { useInstanceId } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';

/** Internal Dependencies */
import { useInnerBlocks } from '../utils';

const TEMPLATE = [
    ['easy-architect/easy-form-label', {}],
    ['easy-architect/easy-form-input', {}],
];

export default function Edit({ clientId }) {

    const { removeBlocks } = useDispatch(blockEditorStore);

    const fieldId = useInstanceId(Edit, 'field');
    const labelBlocks = useInnerBlocks(clientId, 'easy-architect/easy-form-label', false);
    const inputBlocks = useInnerBlocks(clientId, 'easy-architect/easy-form-input', false);

    // derived consts
    const label = labelBlocks[0]?.attributes?.content;
    const required = inputBlocks[0]?.attributes?.required;
    const isInputGroup = inputBlocks?.length > 1;

    // Remove extra label blocks if more than one exists
    useEffect(() => {
        if (labelBlocks.length > 1) {
            // Remove all label blocks except the first one
            const extraLabelClientIds = labelBlocks.slice(1).map(block => block.clientId);
            removeBlocks(extraLabelClientIds);
        }
    }, [labelBlocks, removeBlocks]);

    // Enforce single-input types except for radio and checkbox.
    useEffect(() => {
        if (!inputBlocks.length) return;

        const first = inputBlocks[0];
        const type = first.attributes?.inputType;
        const supportsMultiple = ['radio', 'checkbox'].includes(type);

        if (!supportsMultiple && inputBlocks.length > 1) {
            // Remove extras
            const extra = inputBlocks.slice(1).map(b => b.clientId);
            removeBlocks(extra);
        }
    }, [inputBlocks, removeBlocks]);

    // Sync group input types for radio/checkbox
    useEffect(() => {
        if (inputBlocks.length < 2) return;

        const first = inputBlocks[0];
        const type = first.attributes?.inputType;

        if (['radio', 'checkbox'].includes(type)) {
            inputBlocks.slice(1).forEach(block => {
                if (block.attributes.inputType !== type) {
                    wp.data.dispatch(blockEditorStore).updateBlockAttributes(
                        block.clientId,
                        { inputType: type }
                    );
                }
            });
        }
    }, [inputBlocks]);

    return (
        <div {...useBlockProps()}>
            <BlockContextProvider value={{ fieldId, label, isInputGroup, required }}>
                <InnerBlocks template={TEMPLATE} renderAppender={false} />
            </BlockContextProvider>
        </div>
    );
}
