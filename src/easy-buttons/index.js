import { registerBlockType } from '@wordpress/blocks';
import './style.scss';

import Edit from './edit';
import save from './save';
import metadata from './block.json';

const TEMPLATE = [
	[
		'easy-architect/button',
		{
			style: {
				color: {
					background: '#000',
				},
				spacing: {
					padding: {
						top: 'var:preset|spacing|20',
						bottom: 'var:preset|spacing|20',
						left: 'var:preset|spacing|30',
						right: 'var:preset|spacing|30',
					},
					blockGap: 'var:preset|spacing|20',
				},
				border: {
					radius: '50px',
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
