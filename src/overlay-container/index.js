import { registerBlockType } from '@wordpress/blocks';
import { overlayText as icon } from '@wordpress/icons';
import './style.scss';
import './editor.scss';

import Edit from './edit';
import save from './save';
import metadata from './block.json';

registerBlockType(metadata.name, {
    icon,
    edit: Edit,
    save
});
