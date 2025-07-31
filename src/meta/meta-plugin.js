import { __ } from '@wordpress/i18n';
import { STORE_KEY } from './store/meta-fields-store';
import { store as coreStore } from '@wordpress/core-data';
import { useState, useEffect } from '@wordpress/element';
import { useSelect, dispatch, select } from '@wordpress/data';
import {
    Flex,
    FlexItem,
    TextControl,
    SelectControl,
    Button
} from '@wordpress/components';
import { PluginDocumentSettingPanel } from '@wordpress/editor';

/* intern dependencies */
import { MetaFieldsList } from './components';
import './filters'; // Registers all filters

/**
 * Block Editor Sidebar Plugin for managing custom meta fields.
 */
export default function MetaPlugin() {
    
    // Get the current post type from the editor store
    const { postType, canManageMeta } =
            useSelect( ( select ) => ( {
                postType: select('core/editor').getCurrentPostType(),
                canManageMeta: !!select('core').canUser('update', 'settings')
            }), []);
    
    const [metaFields, setMetaFields] = useState([]);
    const [availableTypes, setAvailableTypes] = useState([]);
    const [label, setLabel] = useState('');
    const [type, setType] = useState('text');
    const [showForm, setShowForm] = useState(false);
    const [adding, setAdding] = useState(false);

    // Fetch meta fields when component mounts
    useEffect(() => {
        wp.apiFetch({ url: '/wp-json/eaar/v1/meta-editor-data?posttype=' + postType })
            .then((response) => {
                // Check for WP_Error-like response
                if (response && (response.code || response.message)) {
                    dispatch('core/notices').createErrorNotice(
                        response.message || __('Unknown error loading meta fields.', 'easy-architect'),
                        { type: 'snackbar' }
                    );
                    setMetaFields([]);
                    setAvailableTypes([]);
                    return;
                }
                // Normal response
                const { metaFields, availableTypes } = response;
                dispatch(STORE_KEY).setMetaFields(metaFields);
                dispatch(STORE_KEY).setAvailableTypes(availableTypes);
                setMetaFields(metaFields);
                setAvailableTypes(availableTypes);
            })
            .catch((error) => {
                dispatch('core/notices').createErrorNotice(
                    error.message || __('Failed to load meta fields.', 'easy-architect'),
                    { type: 'snackbar' }
                );
                setMetaFields([]);
                setAvailableTypes([]);
            });
    }, [postType]);

    /**
     * Re-fetch the post type schema & trigger store update
     * Not working, wait for gutenberg fix
     */
    async function refreshMetaBindings() {
        await dispatch(coreStore).invalidateResolution('getPostType', [postType]);
        console.log('invalidateResolution()');
        //Now *select* the post type; this triggers a refetch if invalidated
        const test = await select( coreStore ).getCurrentPostType();
        console.log( 'getPostType()', test );
    }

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
        let newMeta;
        try {
            newMeta = await wp.apiFetch({
                url: '/wp-json/eaar/v1/smeta?posttype=' + postType + '&label=' + label + '&type=' + type
            })
            if (Array.isArray(newMeta)) {
                setMetaFields(newMeta);
                dispatch('core/notices').createSuccessNotice(
                    __('Meta field added successfully. Reload the editor to use it in Paragraphs etc. with Attributes->content->Your Field', 'easy-architect'),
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

    return (
        <PluginDocumentSettingPanel
            title = { __( 'Meta', 'easy-architect' ) }
            initialOpen = { true }
            className = 'easy-architect-meta'
        >
            <Flex direction="column" gap="2">

                <MetaFieldsList metaFields={metaFields} postType={postType} />
                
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
                                        label: data.label,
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
