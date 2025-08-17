// EasyMetaToolbarDropdown: Toolbar dropdown for connecting block attributes to meta fields.
import { __ } from '@wordpress/i18n';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarDropdownMenu } from '@wordpress/components';
import { connection } from '@wordpress/icons';
import { useMetaConnectionFields } from '../hooks';

export default function EasyMetaToolbarDropdown({ 
    metaField,
    onMetaFieldChange,
    metaFieldType = 'text',
    context
}) {
    const {
        compatibleFields,
        isConnected,
        hasConnectionError,
        isDisabled
    } = useMetaConnectionFields(metaField, metaFieldType, context);

    // Only show the toolbar if there are compatible fields or a field is already connected
    const shouldShowToolbar = compatibleFields.length > 0 || isConnected;
    if (!shouldShowToolbar) {
        return null;
    }

    // Dropdown menu controls: just field labels, no values
    const dropdownControls = [
        {
            title: __('No connection', 'easy-architect'),
            onClick: () => onMetaFieldChange(null),
            isActive: !metaField,
            className: !metaField ? 'is-active' : ''
        },
        ...compatibleFields.map(field => ({
            title: field.label,
            onClick: () => onMetaFieldChange(field.meta_key),
            isActive: metaField === field.meta_key,
            className: metaField === field.meta_key ? 'is-active' : ''
        }))
    ];

    // Label for the dropdown button
    let label = '';
    if (hasConnectionError) {
        label = __('Connection error', 'easy-architect');
    } else if (isConnected) {
        const connected = compatibleFields.find(f => f.meta_key === metaField);
        label = connected
            ? connected.label
            : __('Connected (unknown field)', 'easy-architect');
    } else {
        label = __('Connect to meta field', 'easy-architect');
    }

    return (
        <BlockControls group="parent">
            <ToolbarGroup>
                <ToolbarDropdownMenu
                    icon={connection}
                    label={label}
                    controls={dropdownControls}
                    className={
                        isConnected
                            ? 'easy-meta-toolbar-dropdown easy-meta-toolbar-dropdown--connected'
                            : 'easy-meta-toolbar-dropdown'
                    }
                    toggleProps={{
                        className:
                            isConnected
                                ? 'easy-meta-toolbar-dropdown easy-meta-toolbar-dropdown--connected'
                                : 'easy-meta-toolbar-dropdown',
                        disabled: isDisabled
                    }}
                />
            </ToolbarGroup>
        </BlockControls>
    );
}