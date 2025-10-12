import { useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
	const {
		animationSpeed,
		transitionTiming,
		activeIndex
	} = attributes;

	const blockProps = useBlockProps.save({
		className: 'easy-architect-easy-accordion',
        'data-animation-speed': animationSpeed,
		'data-active-index': activeIndex,
		'data-transition-timing': transitionTiming,
	});

	const innerBlocksProps = useInnerBlocksProps.save(blockProps);

	return <div {...innerBlocksProps} />;
}
