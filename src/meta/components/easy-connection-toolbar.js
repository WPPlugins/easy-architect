import { __ } from '@wordpress/i18n';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarButton, Popover, MenuItem, MenuGroup } from '@wordpress/components';
import { connection } from '@wordpress/icons';
import { useState, useRef } from '@wordpress/element';
import { useMetaConnectionFields } from '../hooks';

/**
 * Convert camelCase to Label Case for display
 * Examples: partialFill → Partial Fill, iconSize → Icon Size
 */
function camelCaseToLabel(camelCase) {
    return camelCase
        .replace(/([a-z])([A-Z])/g, '$1 $2') // Insert space before uppercase letters
        .replace(/^./, str => str.toUpperCase()); // Capitalize first letter
}

/**
 * EasyConnectionToolbar - Multi-level connection toolbar for meta fields
 * 
 * Features:
 * - Single connection: Direct field selection
 * - Multiple connections: Two-level navigation (connections → fields)
 * - Auto-generated labels from camelCase names
 * - WordPress-native styling with MenuItem components
 * - Purple background for connected fields
 * - Proper toggle behavior with outside click detection
 */
export default function EasyConnectionToolbar({ connections, context }) {
    const [selectedConnection, setSelectedConnection] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef();
    
    const connectionEntries = Object.entries(connections);
    const connectionCount = connectionEntries.length;
    
    // Call hooks unconditionally for all connections to get field data
    const connectionFieldsData = {};
    connectionEntries.forEach(([connectionName, connection]) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        connectionFieldsData[connectionName] = useMetaConnectionFields(
            connection.metaKey, 
            connection.type, 
            context
        );
    });
    
    // Don't render if no connections defined
    if (connectionCount === 0) {
        return null;
    }
    
    // Calculate how many connections are currently active
    const connectedCount = connectionEntries.filter(([connectionName, _]) => {
        return connectionFieldsData[connectionName]?.isConnected;
    }).length;
    
    // Generate appropriate button label based on connection status
    let buttonLabel;
    if (connectedCount === 0) {
        buttonLabel = __('Connect to meta fields', 'easy-architect');
    } else if (connectedCount === connectionCount) {
        buttonLabel = __('All connected', 'easy-architect');
    } else {
        buttonLabel = `${connectedCount}/${connectionCount} connected`;
    }

    const className = `easy-connection-toolbar ${connectedCount > 0 ? 'easy-connection-toolbar--connected' : ''}`;

    /**
     * Handle toolbar button click - toggles popover and manages navigation state
     */
    const handleButtonClick = (event) => {
        event.stopPropagation();
        event.preventDefault();
        
        setIsOpen(prev => {
            const newValue = !prev;
            
            if (connectionCount === 1) {
                // Single connection: Open directly to field selection
                const [singleConnectionName] = connectionEntries[0];
                setSelectedConnection(newValue ? singleConnectionName : null);
            } else {
                // Multiple connections: Always start at connection selector
                setSelectedConnection(null);
            }
            
            return newValue;
        });
    };

    /**
     * Handle popover close - ignore closes from button clicks, allow outside clicks
     */
    const handlePopoverClose = (event) => {
        // Button clicks have undefined target - ignore these
        if (!event?.target) {
            return;
        }
        
        // Check if click was inside our button (including SVG children)
        const isButtonClick = event?.target?.closest?.('[data-connection-toggle="true"]');
        if (isButtonClick) {
            return;
        }
        
        // Legitimate outside click - close popover and reset state
        setIsOpen(false);
        setSelectedConnection(null);
    };

    return (
        <BlockControls group="parent">
            <ToolbarGroup>
                <ToolbarButton
                    ref={buttonRef}
                    icon={connection}
                    label={buttonLabel}
                    onClick={handleButtonClick}
                    className={className}
                    aria-expanded={isOpen}
                    data-connection-toggle="true"
                />
                
                {isOpen && (
                    <Popover
                        position="bottom right"
                        onClose={handlePopoverClose}
                        offset={8}
                        __unstableFocusOnMount={false}
                        __unstableAutoFocus={false}
                    >
                        <div style={{ minWidth: '200px' }}>
                            {selectedConnection ? (
                                /* Field Selection Level - Show available meta fields for selected connection */
                                <MenuGroup>
                                    {/* Back button only shown for multiple connections */}
                                    {connectionCount > 1 && (
                                        <MenuItem
                                            onClick={() => setSelectedConnection(null)}
                                            icon="arrow-left-alt2"
                                        >
                                            {__('Back', 'easy-architect')}
                                        </MenuItem>
                                    )}
                                    
                                    {/* No connection option */}
                                    <MenuItem
                                        onClick={() => {
                                            connections[selectedConnection].onMetaFieldChange(null);
                                            setIsOpen(false);
                                        }}
                                        isSelected={!connections[selectedConnection].metaKey}
                                        className={!connections[selectedConnection].metaKey ? 'is-active' : ''}
                                    >
                                        {__('No connection', 'easy-architect')}
                                    </MenuItem>
                                    
                                    {/* Available meta fields */}
                                    {connectionFieldsData[selectedConnection]?.compatibleFields.map(field => (
                                        <MenuItem
                                            key={field.meta_key}
                                            onClick={() => {
                                                connections[selectedConnection].onMetaFieldChange(field.meta_key);
                                                setIsOpen(false);
                                            }}
                                            isSelected={connections[selectedConnection].metaKey === field.meta_key}
                                            className={connections[selectedConnection].metaKey === field.meta_key ? 'is-active' : ''}
                                        >
                                            {field.label}
                                        </MenuItem>
                                    ))}
                                </MenuGroup>
                            ) : (
                                /* Connection Selection Level - Show available connections (multiple connections only) */
                                <MenuGroup>
                                    {connectionEntries.map(([connectionName, connection]) => {
                                        const isConnected = connectionFieldsData[connectionName]?.isConnected;
                                        const connectedField = connectionFieldsData[connectionName]?.compatibleFields.find(
                                            f => f.meta_key === connection.metaKey
                                        );
                                        
                                        // Auto-generate display label from camelCase connection name
                                        const connectionLabel = camelCaseToLabel(connectionName);
                                        
                                        return (
                                            <MenuItem
                                                key={connectionName}
                                                onClick={() => setSelectedConnection(connectionName)}
                                                icon={isConnected ? 'yes' : 'marker'}
                                                info={isConnected ? 
                                                    (connectedField?.label || connection.metaKey) : 
                                                    __('Not connected', 'easy-architect')
                                                }
                                            >
                                                {connectionLabel}
                                            </MenuItem>
                                        );
                                    })}
                                </MenuGroup>
                            )}
                        </div>
                    </Popover>
                )}
            </ToolbarGroup>
        </BlockControls>
    );
}