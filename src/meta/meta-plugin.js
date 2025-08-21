import { __ } from '@wordpress/i18n';
import { STORE_KEY } from './store/meta-fields-store';
import { useState } from '@wordpress/element';
import { useSelect, dispatch } from '@wordpress/data';
import {
    Flex,
    FlexItem,
    TextControl,
    SelectControl,
    Button
} from '@wordpress/components';
import { PluginDocumentSettingPanel } from '@wordpress/editor';

/* intern dependencies */
import { EasyMetaFieldsList } from './components';

/**
 * Block Editor Sidebar Plugin for managing custom meta fields.
 */
export default function MetaPlugin() {
    
    // Get the current post type from the editor store
    const { postType, canManageMeta, availableTypes } =
        useSelect( ( select ) => ( {
            postType: select('core/editor').getCurrentPostType(),
            canManageMeta: !!select('core').canUser('update', 'settings'),
            availableTypes: select(STORE_KEY).getAvailableTypes()
        }), []);
    
    const [label, setLabel] = useState('');
    const [type, setType] = useState('text');
    const [showForm, setShowForm] = useState(false);
    const [adding, setAdding] = useState(false);

    /**
     * Handle adding a new meta field via the REST API.
     * @param {Event} event 
     */
    const onAddMeta = async ( event ) => {
        event.preventDefault();
        if ( label === '' || adding ) {
            return;
        }

        setAdding(true);   
        let newMetaFields;
        try {
            newMetaFields = await wp.apiFetch({
                url: '/wp-json/eaar/v1/smeta?posttype=' + postType + '&label=' + label + '&type=' + type
            })
            if (Array.isArray(newMetaFields)) {
                dispatch(STORE_KEY).setMetaFields(newMetaFields);
                dispatch('core/notices').createSuccessNotice(
                    __('Meta field added successfully. Reload the editor to use it with blocks. with Attributes->content->Your Field', 'easy-architect'),
                    { type: 'snackbar' }
                );
            } else {
                throw new Error( __( 'Failed to add meta field. Please try again.', 'easy-architect' ) );
            }
        } catch ( error ) {
            dispatch('core/notices').createErrorNotice( error.message, {
                type: 'snackbar',
            } );
            setAdding(false);
            return;
        }
        setAdding(false);
        setLabel('');
        setShowForm(false);
    };
    
    /**
     * Handle changes to the new meta field name input.
     * Trims and limits to 36 characters.
     * @param {string} newValue 
     */
    const onChangeMetaName = (newValue) => {
        const value = newValue.trimStart().replace(/\s+/g, ' ').substring(0, 36);
        setLabel(value);
    }

    /**
     * Helber to convert html entities like &amp; to &
     *
     * @param {string} str 
     * @returns {string} 
     */
    const decodeEntities = (str) => {
        const txt = document.createElement('textarea');
        txt.innerHTML = str;
        return txt.value;
    }

    return (
        <PluginDocumentSettingPanel
            title = { __( 'Meta', 'easy-architect' ) }
            initialOpen = { true }
            className = 'easy-architect-meta'
        >
            <Flex direction="column" gap="2">

                <EasyMetaFieldsList/>
                
                {canManageMeta && (
                    <FlexItem>
                        <Button
                            __next40pxDefaultSize
                            onClick={ () => setShowForm( ! showForm ) }
                            className="editor-post-meta__meta-add"
                            aria-expanded={ showForm }
                            variant="link"
                        >
                            { __( 'Add Meta', 'easy-architect') }
                        </Button>
                    </FlexItem>
                )}
                { showForm && canManageMeta && (
                    <form onSubmit={ onAddMeta }>
                        <Flex direction="column" gap="4">
                            <FlexItem>
                                <TextControl
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                    className="editor-post-meta__label-input"
                                    label={ __( 'New Meta Name', 'easy-architect') }
                                    value={ label }
                                    onChange={ (value) => onChangeMetaName(value) }
                                    required
                                />
                            </FlexItem>
                            <FlexItem>
                                <SelectControl
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                    label={ __('Type', 'easy-architect') }
                                    value={ type }
                                    options={Object.entries(availableTypes).map(([key, data]) => ({
                                        label: decodeEntities(data.label),
                                        value: key,
                                    }))}
                                    onChange={setType}
                                    required
                                />
                            </FlexItem>
                            <FlexItem>
                                <Button
                                    __next40pxDefaultSize
                                    variant="secondary"
                                    type="submit"
                                    className="editor-post-meta__meta-submit"
                                    disabled={adding}
                                >
                                    { __( 'Add New Meta', 'easy-architect') }
                                </Button>
                            </FlexItem>
                        </Flex>
                    </form>
                ) }
            </Flex>
            
        </PluginDocumentSettingPanel>
    )
}
