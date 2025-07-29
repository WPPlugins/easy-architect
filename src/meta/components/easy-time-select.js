import { __ } from '@wordpress/i18n';
import { useState, useRef } from '@wordpress/element';
import { Button, BaseControl, Flex, FlexItem } from '@wordpress/components';

export default function EasyTimeSelect({ label, value, onChange }) {
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef();

    const normalize = (val) => {
        if (!val) return '';
        if (/^\d{2}:\d{2}$/.test(val)) return val + ':00';
        if (/^\d{2}:\d{2}:\d{2}$/.test(val)) return val;
        if (/^\d{2}:\d{2}:\d{2}\.\d+$/.test(val)) return val.split('.')[0];
        return '';
    };

    return (
        <BaseControl label={label} __nextHasNoMarginBottom>
            {isEditing ? (
                <div className="editor-time-select__container">
                    <Flex justify="between" align="center" style={{ width: '100%' }}>
                        <FlexItem style={{ flex: 1 }}>
                            <input
                                type="time"
                                step="1"
                                value={normalize(value)}
                                onChange={e => { onChange(normalize(e.target.value)); }}
                                ref={inputRef}
                                autoFocus
                                aria-label={__('Time', 'easy-architect')}
                                className="editor-time-select__input"
                            />
                        </FlexItem>
                        <FlexItem>
                            <Flex gap={0} align="center">
                                <Button
                                    onClick={() => {
                                        const now = new Date();
                                        onChange(
                                            `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
                                        );
                                    }}
                                    size="small"
                                    variant="tertiary"
                                >
                                    {__('Now', 'easy-architect')}
                                </Button>
                                <Button
                                    icon="no-alt"
                                    label={__('Close', 'easy-architect')}
                                    onClick={() => setIsEditing(false)}
                                    size="small"
                                    variant="tertiary"
                                />
                            </Flex>
                        </FlexItem>
                    </Flex>
                </div>
            ) : (
                <Button
                    onClick={() => setIsEditing(true)}
                    className="editor-meta-date__preview editor-time-select__input"
                    __next40pxDefaultSize
                >
                    {normalize(value) || __('Set time', 'easy-architect')}
                </Button>
            )}
        </BaseControl>
    );
}