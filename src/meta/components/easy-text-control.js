/* WordPress dependencies */
import { 
    TextControl,
    __experimentalText as HelpText
} from '@wordpress/components';

/**
 * EasyTextControl - Pure text input UI component
 * Shows label automatically when provided
 */
export default function EasyTextControl({ 
    value, 
    onChange,
    disabled = false,
    constraints = {},
    label,      // If provided, show it above input
    help,       // If provided, show help text below input
    helpError   // If true, style help text as error
}) {
    return (
        <div className="easy-text-control easy-controller">
            {/* Auto-show label when provided */}
            {label && (
                <div className="easy-text-control__label">
                    <span className="easy-label">
                        {label}
                    </span>
                </div>
            )}
            
            <TextControl
                __next40pxDefaultSize
                __nextHasNoMarginBottom
                label="" // No WordPress label - we handle our own
                value={value || ''}
                onChange={onChange}
                disabled={disabled}
                maxLength={constraints.maxLength}
            />
            
            {/* Component handles its own help text with error styling */}
            {help && (
                <HelpText className={`easy-help-text ${helpError ? 'easy-help-text--error' : ''}`}>
                    {help}
                </HelpText>
            )}
        </div>
    );
}