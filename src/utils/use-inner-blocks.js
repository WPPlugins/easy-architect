import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { store as blockEditorStore } from '@wordpress/block-editor';

/**
 * Recursively collect all blocks matching a name
 */
const getInputBlocksRecursively = (blocks, blockName, filterInvisible) => {
    const result = [];
    const queue = [...blocks];
    while (queue.length) {
        const block = queue.shift();
        const isInvisible = block.attributes?.metadata?.blockVisibility === false;
        if (block.name === blockName && (!filterInvisible || !isInvisible)) {
            result.push(block);
        }
        if (block.innerBlocks?.length) {
            queue.unshift(...block.innerBlocks);
        }
    }
    return result;
};

const useInnerBlocks = (clientId, blockName = 'easy-architect/easy-form-input', filterInvisible = true) => {
    const block = useSelect(
        (select) => select(blockEditorStore).getBlock(clientId),
        [clientId]
    );

    const innerBlocks = useMemo(() => {
        if (!block || !block.innerBlocks?.length) return [];
        return getInputBlocksRecursively(block.innerBlocks, blockName, filterInvisible);
    }, [block]);

    return innerBlocks;
};

export default useInnerBlocks;
