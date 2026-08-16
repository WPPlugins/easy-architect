/* WordPress dependencies */
import { useSelect, useDispatch } from '@wordpress/data';
import { store as blockEditorStore, useBlockEditContext } from '@wordpress/block-editor';

/**
 * Parent Click Overlay Component
 * 
 * Provides an invisible overlay that captures clicks to select the parent block first
 * 
 * Features:
 * - Automatic overlay visibility based on selection state
 * - Integrates with WordPress block editor selection system
 * - Accessible with proper ARIA attributes
 * 
 * Usage:
 * ```javascript
 * // In parent block's edit component
 * <ParentClickOverlay />
 * ```
 * 
 * Behavior:
 * - When parent or any child is selected → Overlay hidden (children selectable)
 * - When nothing is selected → Overlay visible (click selects parent)
 * 
 * @returns {JSX.Element|null} Invisible overlay div or null
 */
export default function ParentClickOverlay() {
    
    // Get current block context (clientId, selection state)
    const { clientId, isSelected } = useBlockEditContext();
    
    // Access block editor dispatch actions
    const { selectBlock } = useDispatch( blockEditorStore );
   
    // Check if any child block is currently selected
    const hasSelectedChildren = useSelect(
        ( select ) => select( blockEditorStore ).hasSelectedInnerBlock( clientId, true ),
        [ clientId ]
    );
    
    // Show overlay only when parent is not selected AND no children are selected
    // This allows normal child interaction when appropriate
    const selectableChildren = isSelected || hasSelectedChildren;

    // Don't render overlay if children can be selected normally
    if ( selectableChildren ) {
        return null;
    }
    
    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                zIndex: 10,
                cursor: 'pointer'
            }}
            role="presentation"  // Screen reader: this is decorative, not interactive
            onClick={ () => selectBlock( clientId ) }  // Select parent on click
        />
    );
}
