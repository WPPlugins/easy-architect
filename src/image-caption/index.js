// image-caption/index.js - preserve styles in both directions
import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';

import './style.scss';

registerBlockType( metadata.name, {
    ...metadata,
    edit: Edit
});