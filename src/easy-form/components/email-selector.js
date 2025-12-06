import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { isEmail } from '@wordpress/url';
import {
    SelectControl,
    __experimentalInputControl as InputControl,
} from '@wordpress/components';

export default function EmailSelect({ email, setEmail }) {

    const [isCustom, setIsCustom] = useState(false);
    const [customEmail, setCustomEmail] = useState(email || '');

    const { options } = useSelect((select) => {
        const users = select('core').getEntityRecords(
            'root', 
            'user', 
            { per_page: -1, context: 'edit' }
        );

        const emailOptions =
            users?.map((user) => ({
                label: `${user.name} <${user.email}>`,
                value: user.email,
            })) ?? [];

        return {
            options: [
                { label: __('Custom…', 'easy-architect'), value: '_custom' },
                ...emailOptions,
            ],
        };
    }, []);

    // Determine mode
    useEffect(() => {
        const isListed = options.some((o) => o.value === email);
        setIsCustom(!isListed);
    }, [options, email]);

    return (
        <>
            <SelectControl
                __next40pxDefaultSize
                __nextHasNoMarginBottom
                label={__('Send To', 'easy-architect')}
                value={isCustom ? '_custom' : email}
                options={options}
                onChange={(value) => {
                    if (value === '_custom') {
                        setIsCustom(true);
                        setEmail(customEmail || '');
                    } else {
                        setIsCustom(false);
                        setEmail(value);
                    }
                }}
            />

            {isCustom && (
                <InputControl
                    __next40pxDefaultSize
                    label={__('Custom Email', 'easy-architect')}
                    value={customEmail}
                    onChange={(value) => {
                        setCustomEmail(value);
                        setEmail(value);
                    }}
                    help={
                        isEmail(customEmail)
                            ? __('✓ Valid email', 'easy-architect')
                            : __('✗ Invalid email', 'easy-architect')
                    }
                />
            )}
        </>
    );
}
