import { registerBlockType } from '@wordpress/blocks';
//import './style.scss';

import Edit from './edit';
import save from './save';
import metadata from './block.json';

const TEMPLATE = [
	[
		'easy-architect/easy-image',
		{},
		[
			[
				'easy-architect/image-display',
				{
					aspectRatio: { w: 1, h: 1 },
					lightboxOptions: {
						source: 'caption',
						customCaption: '',
						captionAlignment: 'bottom left',
					},
				},
			],
		],
	],
];

registerBlockType( metadata.name, {
	edit: Edit,
	save,
	template: TEMPLATE,
} );
