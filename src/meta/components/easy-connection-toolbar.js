import { __ } from '@wordpress/i18n';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarButton, Popover, MenuItem, MenuGroup } from '@wordpress/components';
import { connection } from '@wordpress/icons';
import { useState, useRef } from '@wordpress/element';
import { useMetaConnectionFields } from '../hooks';

/**
 * Convert camelCase to LABEL CASE for display (matching sidebar style)
 * Examples: partialFill → PARTIAL FILL, iconSize → ICON SIZE
 */
function camelCaseToLabel(camelCase) {
    return camelCase
        .replace(/([a-z])([A-Z])/g, '$1 $2') // Insert space before uppercase letters
        .toUpperCase(); // Convert to uppercase to match sidebar labels
}

/**
 * EasyConnectionToolbar - Multi-level connection toolbar for meta fields
 * 
 * Features:
 * - Only shows connections that have compatible fields available
 * - Hides entire toolbar if no connections have compatible fields
 * - Smart filtering: image connections only show if image fields exist
 * - Single vs multiple connection logic based on available connections
 */
export default function EasyConnectionToolbar({ connections, context }) {
    const [selectedConnection, setSelectedConnection] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef();

    const connectionEntries = Object.entries(connections);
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
    
    // Filter connections to only include those with compatible fields available
    const availableConnections = connectionEntries.filter(([connectionName, _]) => {
        const fieldData = connectionFieldsData[connectionName];
        return fieldData?.compatibleFields?.length > 0 || fieldData?.isConnected;
    });
    
    const availableConnectionCount = availableConnections.length;

    // Early return if no connections have compatible fields
    if (availableConnectionCount === 0) {
        return null;
    }
    
    // Calculate how many available connections are currently active
    const connectedCount = availableConnections.filter(([connectionName, _]) => {
        return connectionFieldsData[connectionName]?.isConnected;
    }).length;

    // Check if any connections have errors
    const hasConnectionErrors = availableConnections.some(([connectionName, _]) => {
        return connectionFieldsData[connectionName]?.hasConnectionError;
    });

    // Generate appropriate button label based on connection status
    let buttonLabel;
    if (hasConnectionErrors) {
        buttonLabel = __('Connection error', 'easy-architect');
    } else if (connectedCount === 0) {
        buttonLabel = __('Connect to meta fields', 'easy-architect');
    } else if (connectedCount === availableConnectionCount) {
        buttonLabel = __('All connected', 'easy-architect');
    } else {
        const ratio = `${connectedCount}/${availableConnectionCount}`;
        const connectedWord = __('connected', 'easy-architect');
        buttonLabel = `${ratio} ${connectedWord}`;
    }

    // Generate CSS classes based on state priority: error > connected > default
    let className = 'easy-connection-toolbar';
    if (hasConnectionErrors) {
        className += ' easy-connection-toolbar--error';
    } else if (connectedCount > 0) {
        className += ' easy-connection-toolbar--connected';
    }

    /**
     * Handle toolbar button click - toggles popover and manages navigation state
     */
    const handleButtonClick = (event) => {
        event.stopPropagation();
        event.preventDefault();
        
        setIsOpen(prev => {
            const newValue = !prev;
            
            if (availableConnectionCount === 1) {
                // Single available connection: Open directly to field selection
                const [singleConnectionName] = availableConnections[0];
                setSelectedConnection(newValue ? singleConnectionName : null);
            } else {
                // Multiple available connections: Always start at connection selector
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
                                    {/* Back button only shown for multiple available connections */}
                                    {availableConnectionCount > 1 && (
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
                                /* Connection Selection Level - Show only available connections */
                                <MenuGroup>
                                    {availableConnections.map(([connectionName, connection]) => {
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