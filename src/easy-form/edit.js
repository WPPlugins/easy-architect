import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    useInnerBlocksProps,
    InnerBlocks,
    BlockContextProvider,
    InspectorControls
} from '@wordpress/block-editor';
import {
    BaseControl,
    PanelBody,
    TextControl,
    ToggleControl,
    __experimentalInputControl as InputControl,
} from '@wordpress/components';
import { useEffect } from '@wordpress/element';
import { useInstanceId } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
 import { store as coreStore } from '@wordpress/core-data';
import { isEmail } from '@wordpress/url';

/** Internal Dependencies */
import { EmailSelector } from './components';
import { FORM_TEMPLATE } from './template';
import { useInnerBlocks } from '../utils';
import './editor.scss';


export default function Edit({ attributes, setAttributes, clientId }) {

	const { formId, name, email, collectSpam, spamEmail } = attributes;
    const instanceId = useInstanceId(Edit, 'form');
    const inputBlocks = useInnerBlocks(clientId, 'easy-architect/easy-form-input');

    const defaultSpamAddress = useSelect(
        (select) => {
            const site = select(coreStore).getSite();
            const domain = site?.url ? new URL(site.url).hostname : '';
            return domain ? `spam@${domain}` : 'spam@local';
        },
        []
    );

    const help = (() => {
        if (!spamEmail) {
            return __('Using default spam address.', 'easy-architect') + ' ' + defaultSpamAddress;
        }

        return isEmail(spamEmail)
            ? __('✓ Valid email', 'easy-architect')
            : __('✗ Invalid email', 'easy-architect');
    })();

    useEffect(() => {
        if (!formId) {
            setAttributes({ formId: 'easy-' + instanceId + '-' + clientId.substr(0, 8) });
        }
    }, []);

    const blockProps = useBlockProps();
    const innerBlocksProps = useInnerBlocksProps( blockProps, { template: FORM_TEMPLATE });

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Form Settings', 'easy-architect')}>
                    <TextControl
                        __nextHasNoMarginBottom
                        __next40pxDefaultSize
                        label={__('Name', 'easy-architect')}
                        value={name}
                        onChange={(value) => setAttributes({ name: value })}
                        placeholder={__('Contact Form', 'easy-architect')}
                    />
                    <EmailSelector
                        email={email}
                        setEmail={(email) => setAttributes({ email })}
                    />
                </PanelBody>
                <PanelBody title={__('Spam Settings', 'easy-architect')}>
                    <BaseControl
                        __nextHasNoMarginBottom
                        help={__(
                            'By default, detected spam submissions are discarded. Enable this option if you want to receive spam submissions for review instead.',
                            'easy-architect'
                        )}
                    >
                        <ToggleControl
                            __nextHasNoMarginBottom
                            label={__('Collect Spam', 'easy-architect')}
                            checked={collectSpam}
                            onChange={() => setAttributes({ collectSpam: !collectSpam })}
                        />
                    </BaseControl>

                    {collectSpam && (
                        <InputControl
                            __next40pxDefaultSize
                            label={__('Spam Email', 'easy-architect')}
                            value={spamEmail}
                            placeholder={defaultSpamAddress}
                            onChange={(value) => {
                                setAttributes({ spamEmail: value })
                            }}
                            help={help}
                        />
                    )}
                </PanelBody>
            </InspectorControls>

            <BlockContextProvider value={{ inputBlocks }}>
                <form {...innerBlocksProps} />
            </BlockContextProvider>
        </>
    );
}
