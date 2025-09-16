import { __ } from '@wordpress/i18n';
import {
    FocalPointPicker,
    __experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';

export default function ObjectPositionControl({ objectPosition, setObjectPosition, mediumSrc }) {
    return (
        <ToolsPanelItem
            hasValue={() => !!objectPosition}
            label={__('Object Position', 'easy-architect')}
            onDeselect={() => setObjectPosition(undefined)}
            onSelect={() => setObjectPosition({ x: 0.5, y: 0.5 })}
            isShownByDefault={false}
        >
            <FocalPointPicker
                __nextHasNoMarginBottom
				label={ __( 'Object Position', 'easy-architect' ) }
				url={ mediumSrc }
				value={ objectPosition }
                onChange={(value) => { setObjectPosition(value) }}
                help={ __('Instance object position is overwriting the media upload object position.', 'easy-architect') }
            />
        </ToolsPanelItem>
    );
} 