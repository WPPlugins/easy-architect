/* WordPress dependencies */
import { __ } from '@wordpress/i18n';
import { Flex, __experimentalText as HelpText } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';

/* Internal dependencies */
import EasyMetaButton from './easy-meta-button';
import { STORE_KEY } from '../store/meta-fields-store';

/**
 * EasyControlWrapper - Reusable wrapper for meta field integration
 */
export default function EasyControlWrapper({
    label,
    children,
    help,
    metaField,
    onMetaFieldChange,
    metaKeyController,
    metaFieldType = 'text',
    constraints = {},
    context
}) {
    const [metaHelpInfo, setMetaHelpInfo] = useState(null);
    
    // Auto-detect if this is a meta-connected component
    const hasMetaConnection = !!(metaField !== undefined || onMetaFieldChange);
    
    /* WordPress data - Current editor context */
    const { clientId } = useSelect((select) => {
        // Only fetch clientId if we need it (for meta connections or meta field management)
        if (!hasMetaConnection && !metaKeyController) return {};
        
        return {
            clientId: select('core/block-editor').getSelectedBlockClientId()
        };
    }, [hasMetaConnection, metaKeyController]);
    
    /* Connection awareness - Only in meta-field mode */
    const { connections, isUsedBySelected, metaConstraints } = useSelect((select) => {
        if (!metaKeyController) return {}; // Component mode doesn't need this
        
        return {
            connections: select(STORE_KEY)?.getMetaFieldConnections(metaKeyController) || [],
            isUsedBySelected: select(STORE_KEY)?.isMetaFieldUsedBySelectedBlock(metaKeyController, clientId) || false,
            metaConstraints: select(STORE_KEY)?.getMetaFieldConstraints(metaKeyController) || {}
        };
    }, [metaKeyController, clientId]);
    
    /* Computed values */
    const isConnected = !!metaField;
    const finalConstraints = { ...constraints, ...metaConstraints };
    
    /* Dynamic help text - prioritize meta connection help over static help */
    const helpText = metaHelpInfo?.text || help;

    return (
        <div className={
            metaKeyController && isUsedBySelected 
                ? 'easy-control-wrapper easy-control-wrapper--highlighted'
                : 'easy-control-wrapper'
        }>
            <Flex direction="column" gap={1}>
                
                {/* Header row - Label and connection controls */}
                <Flex 
                    align="center" 
                    justify={
                        (metaKeyController && connections?.length > 0) 
                            ? "space-between" 
                            : "flex-start"
                    } 
                    gap={1}
                >
                    <span className="easy-control-wrapper__label">{label}</span>
                    
                    {/* Meta connection button - Only show if meta connection capability exists */}
                    {hasMetaConnection && !metaKeyController && (
                        <EasyMetaButton 
                            metaField={metaField}
                            onMetaFieldChange={onMetaFieldChange}
                            metaFieldType={metaFieldType}
                            onHelpTextChange={setMetaHelpInfo}
                            context={context}
                        />
                    )}
                    
                    {/* Connection indicator - Only for meta field management */}
                    {metaKeyController && connections?.length > 0 && (
                        <span className={`easy-control-wrapper__connections ${
                            isUsedBySelected ? 'easy-control-wrapper__connections--active' : ''
                        }`}>
                            {connections.length} connected
                        </span>
                    )}
                </Flex>
                
                {/* Input control */}
                {typeof children === 'function' 
                    ? children({ 
                        disabled: isConnected, 
                        constraints: finalConstraints,
                        isConnected 
                      })
                    : children
                }
                
                {/* Help text - Clean error detection */}
                {helpText && (
                    <HelpText 
                        className={`components-help ${metaHelpInfo?.isError ? 'components-help--error' : ''}`}
                    >
                        {helpText}
                    </HelpText>
                )}
                
            </Flex>
        </div>
    );
}