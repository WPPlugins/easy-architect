/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { image as icon } from '@wordpress/icons';
import './style.scss';

import Edit from './edit';
import metadata from './block.json';

registerBlockType(metadata.name, {
    icon,
    example: {
        attributes: {
            sizeSlug: 'large',
            url: window.easyArchitect?.pluginUrl + 'admin/img/preview.jpg',
            showCaption: true,
            caption: __('Beautiful example image for Easy Image block.', 'easy-architect'),
            alt: __('Example preview image', 'easy-architect'),
            width: '480px',
            aspectRatio: '16/9',
        },
	},
    edit: Edit
});
