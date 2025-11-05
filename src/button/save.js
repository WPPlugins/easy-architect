import { useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { url, linkTarget, rel, enableScroll, scrollBehavior, hoverEffect } = attributes;
    const blockProps = useBlockProps.save({
        className: hoverEffect ? `hover-effect-${hoverEffect}` : '',
    });
    const innerBlocksProps = useInnerBlocksProps.save(blockProps);
    
    // Only add href if url is set
    const linkProps = {
        ...(url && { href: url }),
        ...(linkTarget && { target: linkTarget }),
        ...(rel && { rel }),
        'data-enable-scroll': enableScroll,
        'data-scroll-behavior': scrollBehavior,
    };
    
    return (
        <a 
            {...linkProps}
            {...innerBlocksProps}
        />
    );
}