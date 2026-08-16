import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { 
    ToolbarButton, 
    Popover,
    MenuGroup,
    MenuItem
} from '@wordpress/components';
import { 
    BlockControls,
    LinkControl 
} from '@wordpress/block-editor';
import { displayShortcut } from '@wordpress/keycodes';
import { link, linkOff } from '@wordpress/icons';
import { useSelect } from '@wordpress/data';

const NEW_TAB_TARGET = '_blank';
const NOFOLLOW_REL = 'nofollow';

export default function LinkBlockControl({ 
    url, 
    linkTarget, 
    rel, 
    onChange, 
    isSelected,
    popoverAnchor 
}) {
    const [isEditingURL, setIsEditingURL] = useState(false);
    const isURLSet = !!url;
    const opensInNewTab = linkTarget === NEW_TAB_TARGET;
    const nofollow = !!rel?.includes(NOFOLLOW_REL);
    
    // Check if current URL is an anchor
    const isAnchorLink = url && url.startsWith('#');
    
    // Conditional link settings - exclude opensInNewTab and nofollow for anchors
    const linkSettings = isAnchorLink 
        ? [] 
        : [
            ...LinkControl.DEFAULT_LINK_SETTINGS,
            {
                id: 'nofollow',
                title: __('Mark as nofollow'),
            },
        ];

    // Get all blocks with anchors
    const anchorSuggestions = useSelect((select) => {
        const { getBlocks } = select('core/block-editor');
        const blocks = getBlocks();
        const suggestions = [
            {
                id: 'top',
                title: __('Top of page', 'easy-architect'),
                url: '#',
                type: 'anchor'
            },
            {
                id: 'bottom',
                title: __('Bottom of page', 'easy-architect'),
                url: '#bottom',
                type: 'anchor'
            }
        ];

        const extractAnchors = (blocks) => {
            blocks.forEach((block) => {
                if (block.attributes.anchor) {
                    suggestions.push({
                        id: block.attributes.anchor,
                        title: `${block.name.split('/')[1]} - #${block.attributes.anchor}`,
                        url: `#${block.attributes.anchor}`,
                        type: 'anchor'
                    });
                }
                if (block.innerBlocks && block.innerBlocks.length > 0) {
                    extractAnchors(block.innerBlocks);
                }
            });
        };
        
        extractAnchors(blocks);
        return suggestions;
    }, []);

    function startEditing(event) {
        event.preventDefault();
        setIsEditingURL(true);
    }

    function unlink() {
        onChange({
            url: undefined,
            linkTarget: undefined,
            rel: undefined,
        });
        setIsEditingURL(false);
    }

    useEffect(() => {
        if (!isSelected) {
            setIsEditingURL(false);
        }
    }, [isSelected]);

    function getUpdatedLinkAttributes({ url: newURL, opensInNewTab: newOpensInNewTab, nofollow: newNofollow }) {
        const newLinkTarget = newOpensInNewTab ? NEW_TAB_TARGET : undefined;
        
        let updatedRel = rel;
        if (newOpensInNewTab && !rel?.includes('noreferrer')) {
            updatedRel = rel ? `${rel} noreferrer` : 'noreferrer';
        }
        if (newNofollow && !rel?.includes(NOFOLLOW_REL)) {
            updatedRel = updatedRel ? `${updatedRel} ${NOFOLLOW_REL}` : NOFOLLOW_REL;
        }
        if (!newNofollow && rel?.includes(NOFOLLOW_REL)) {
            updatedRel = updatedRel?.replace(NOFOLLOW_REL, '').trim();
        }
        if (!newOpensInNewTab && rel?.includes('noreferrer')) {
            updatedRel = updatedRel?.replace('noreferrer', '').trim();
        }

        return {
            url: newURL,
            linkTarget: newLinkTarget,
            rel: updatedRel || undefined,
        };
    }

    const handleAnchorClick = (anchorUrl) => {
        onChange({
            url: anchorUrl,
            linkTarget: undefined,
            rel: undefined,
        });
        setIsEditingURL(false);
    };

    return (
        <>
            <BlockControls group="block">
                <ToolbarButton
                    name="link"
                    icon={!isURLSet ? link : linkOff}
                    title={!isURLSet ? __('Link') : __('Unlink')}
                    shortcut={
                        !isURLSet
                            ? displayShortcut.primary('k')
                            : displayShortcut.primaryShift('k')
                    }
                    onClick={!isURLSet ? startEditing : unlink}
                    isActive={isURLSet}
                />
            </BlockControls>

            {isSelected && (isEditingURL || isURLSet) && (
                <Popover
                    placement="bottom"
                    onClose={() => setIsEditingURL(false)}
                    anchor={popoverAnchor}
                    focusOnMount={isEditingURL ? 'firstElement' : false}
                    __unstableSlotName="__unstable-block-tools-after"
                    shift
                >
                    <LinkControl
                        value={{ url, opensInNewTab, nofollow }}
                        onChange={({ url: newURL, opensInNewTab: newOpensInNewTab, nofollow: newNofollow }) =>
                            onChange(
                                getUpdatedLinkAttributes({
                                    rel,
                                    url: newURL,
                                    opensInNewTab: newOpensInNewTab,
                                    nofollow: newNofollow,
                                })
                            )
                        }
                        onRemove={unlink}
                        forceIsEditingLink={isEditingURL}
                        settings={linkSettings}
                        renderControlBottom={() => (
                            isEditingURL && anchorSuggestions.length > 0 && (
                                <div style={{ borderTop: '1px solid #ddd', marginTop: '8px', paddingTop: '8px' }}>
                                    <MenuGroup label={__('Page anchors', 'easy-architect')}>
                                        {anchorSuggestions.map((anchor) => (
                                            <MenuItem
                                                key={anchor.id}
                                                onClick={() => handleAnchorClick(anchor.url)}
                                            >
                                                {anchor.title}
                                            </MenuItem>
                                        ))}
                                    </MenuGroup>
                                </div>
                            )
                        )}
                    />
                </Popover>
            )}
        </>
    );
}