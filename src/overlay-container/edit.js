import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { dispatch } from '@wordpress/data';
import { plus } from '@wordpress/icons';

const CustomAppender = ({ rootClientId }) => {
    const insertCustomCaption = () => {
        dispatch('core/block-editor').insertBlocks(
            wp.blocks.createBlock('easy-architect/image-caption', {
                className: 'is-style-overlay',
            }),
            undefined, // index (append at the end)
            rootClientId
        );
    };
    return (
        <Button
            className="block-editor-inserter__toggle is-next-40px-default-size"
            icon={plus}
            label="Add Overlay Caption"
            onClick={insertCustomCaption}
        />
    );
};

export default function Edit({clientId, isSelected}) {
    const blockProps = useBlockProps({
        style: {
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            pointerEvents: isSelected ? 'none' : 'auto',
        },
    });

    return (
        <div {...blockProps}>
            <InnerBlocks
                allowedBlocks={['easy-architect/image-caption']}
                renderAppender={() => <CustomAppender rootClientId={clientId} />}
            />       
        </div>
    );
}
