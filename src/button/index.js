import { registerBlockType } from '@wordpress/blocks';
import './style.scss';

import Edit from './edit';
import save from './save';
import metadata from './block.json';

const TEMPLATE = [
	[
		'easy-architect/easy-glyph',
		{
			glyph: '↑',
			className: 'icon',
			style: {
				color: {
					text: '#fff',
				},
				typography: { lineHeight: '1' },
			},
			fontSize: 'x-large',
		},
	],
	[
		'core/paragraph',
		{
			placeholder: 'Button text...',
			style: {
				color: {
					text: '#fff',
				},
				typography: {
					lineHeight: '1',
					textTransform: 'uppercase',
				},
			},
		},
	],
];

registerBlockType( metadata.name, {
	edit: Edit,
	save,
	template: TEMPLATE,
} );
