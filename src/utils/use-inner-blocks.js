import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { store as blockEditorStore } from '@wordpress/block-editor';

/**
 * Recursively collect all blocks matching a name.
 *
 * @param {Array<Object>} blocks          Array of Gutenberg blocks to search through.
 * @param {string}        blockName       The name of the block type to filter by.
 * @param {boolean}       filterInvisible Whether to filter out invisible blocks.
 * @return {Array<Object>}                Array of matched Gutenberg blocks.
 */
const getInputBlocksRecursively = ( blocks, blockName, filterInvisible ) => {
	const result = [];
	const queue = [ ...blocks ];
	while ( queue.length ) {
		const block = queue.shift();
		const isInvisible =
			block.attributes?.metadata?.blockVisibility === false;
		if (
			block.name === blockName &&
			( ! filterInvisible || ! isInvisible )
		) {
			result.push( block );
		}
		if ( block.innerBlocks?.length ) {
			queue.unshift( ...block.innerBlocks );
		}
	}
	return result;
};

/**
 * Custom hook to retrieve inner blocks recursively.
 *
 * @param {string}  clientId          The unique ID of the block.
 * @param {string}  [blockName]       The name of the block type to filter by.
 * @param {boolean} [filterInvisible] Whether to filter out invisible blocks.
 * @return {Array}                    Array of found inner blocks.
 */
const useInnerBlocks = (
	clientId,
	blockName = 'easy-architect/easy-form-input',
	filterInvisible = true
) => {
	const block = useSelect(
		( select ) => select( blockEditorStore ).getBlock( clientId ),
		[ clientId ]
	);

	const innerBlocks = useMemo( () => {
		if ( ! block || ! block.innerBlocks?.length ) {
			return [];
		}
		return getInputBlocksRecursively(
			block.innerBlocks,
			blockName,
			filterInvisible
		);
	}, [ block ] );

	return innerBlocks;
};

export default useInnerBlocks;
