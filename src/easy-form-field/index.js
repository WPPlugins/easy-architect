import { registerBlockType } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import Edit from './edit';
import save from './save';
import metadata from './block.json';

const TEMPLATE = [
	[ 'easy-architect/easy-form-label', {} ],
	[ 'easy-architect/easy-form-input', {} ],
];

registerBlockType( metadata.name, {
	edit: Edit,
	save,
	template: TEMPLATE,
} );
