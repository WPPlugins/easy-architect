import { registerBlockType } from '@wordpress/blocks';
import { image as icon } from '@wordpress/icons';
import './style.scss';

import Edit from './edit';
import metadata from './block.json';

registerBlockType(metadata.name, {
    icon,
    edit: Edit
});
