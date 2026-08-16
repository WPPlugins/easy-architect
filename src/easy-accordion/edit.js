/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
} from '@wordpress/block-editor';
import { useRef, useEffect } from '@wordpress/element';
import { useSelect, select } from '@wordpress/data';
import { PanelBody, RangeControl, SelectControl } from '@wordpress/components';
import { TEMPLATE } from './template';


const TRANSITION_TIMING_SELECT_OPTIONS = [
    { label: 'ease', value: 'ease' },
    { label: 'ease-in', value: 'ease-in' },
    { label: 'ease-out', value: 'ease-out' },
    { label: 'ease-in-out', value: 'ease-in-out' },
    { label: 'linear', value: 'linear' },
    { label: 'bounce', value: 'cubic-bezier(0.3, 0.8, 0.3, 1.3)' },
];


/**
 * Edit component for the Easy Accordion block.
 *
 * This component manages accordion expand/collapse animation,
 * tracks the active accordion index, and keeps inner block
 * states synced in the editor.
 */
export default function Edit({ clientId, attributes, setAttributes }) {
    const {
        animationSpeed,
        transitionTiming,
        activeIndex
    } = attributes;

    const containerRef = useRef(null);
    const activeIndexRef = useRef(activeIndex);


    /**
     * Retrieve inner blocks.
     */
    const accordions = useSelect(
        (select) => select('core/block-editor').getBlocks(clientId),
        []
    );

    /**
     * Utility to get all accordion DOM elements inside the container.
     */
    const getAccordions = () => {
        const container = containerRef.current;
        const accordionEls = accordions.map(block => {
            return container.querySelector(`[data-block="${block.clientId}"]`);
        });
        return accordionEls;
    };

    // --- Panel + Toggle Controls -----------------------------

    const openPanel = (accordion) => {
        const panel = accordion.querySelector('.panel');
        if (!panel) return;
        panel.style.transition = `margin-top ${animationSpeed}ms ${transitionTiming}`;
        panel.style.marginTop = '0';
    };

    const closePanel = (accordion) => {
        const panel = accordion.querySelector('.panel');
        if (!panel) return;
        const height = panel.getBoundingClientRect().height;
        panel.style.transition = `margin-top ${animationSpeed}ms ${transitionTiming}`;
        panel.style.marginTop = `-${height - 1}px`;
    };

    const openToggle = (accordion) => {
        const toggle = accordion.querySelector('.toggle');
        if (!toggle) return;
        toggle.style.transition = `transform ${animationSpeed}ms ${transitionTiming}`;
        toggle.style.transform = 'rotate(90deg)';
    };

    const closeToggle = (accordion) => {
        const toggle = accordion.querySelector('.toggle');
        if (!toggle) return;
        toggle.style.transition = `transform ${animationSpeed}ms ${transitionTiming}`;
        toggle.style.transform = 'rotate(0)';
    };

    /**
     * Combined open/close helpers
     */
    const openAccordion = (accordion) => {
        openPanel(accordion);
        openToggle(accordion);
    };

    const closeAccordion = (accordion) => {
        closePanel(accordion);
        closeToggle(accordion);
    };

    // --- Sync helpers (non-animated) --------------------------

    /**
     * Instantly set toggle to "open" visual state without animation.
     */
    const syncToggle = (toggle) => {
        if (!toggle) return;
        toggle.style.transition = 'none';
        toggle.style.transform = 'rotate(90deg)';
    };

    /**
     * Instantly collapse a panel to its hidden position.
     */
    const syncPanel = (panel) => {
        if (!panel) return;
        const height = panel.getBoundingClientRect().height;
        panel.style.transition = 'none';
        panel.style.marginTop = `-${height - 1}px`;
    };

    /**
     * Sync an accordion’s open/closed state visually
     * without triggering transitions.
     */
    const syncAccordion = (accordion, index) => {
        const isOpen = index === activeIndex;
        if (isOpen) {
            const toggle = accordion.querySelector('.toggle');
            syncToggle(toggle);
        } else {
            const panel = accordion.querySelector('.panel');
            syncPanel(panel);
        }
    };

    // --- ResizeObserver ---------------------------------------

    /**
     * On first mount and when accordion order changes,
     * sync their visual state and attach ResizeObservers
     * so closed panels stay consistent when resized.
     */
    useEffect(() => {
        const accordions = getAccordions();
        const observers = [];

        accordions.forEach((accordion, index) => {
            syncAccordion(accordion, index);

            const panel = accordion.querySelector('.panel');
            if (!panel) return;

            const observer = new ResizeObserver(() => {
                // Only sync closed panels
                if (index !== activeIndexRef.current) {
                    syncPanel(panel);
                }
            });

            observer.observe(panel);
            observers.push(observer);
        });

        return () => observers.forEach((obs) => obs.disconnect());
    }, [containerRef.current, accordions]);

    // --- Selection Helpers ------------------------------------

    const isHeader = (attributes) => {
        return attributes?.className?.split(' '). includes('header') || false;
    };

    const isPanel = (attributes) => {
        return attributes?.className?.split(' '). includes('panel') || false;
    }

    const isAccordion = (attributes) => {
        return attributes?.metadata?.eaarType === 'accordion';
    };

    // --- Click Handling ---------------------------------------

    /**
     * When a user clicks within the accordion editor area:
     * - Determine if the click occurred in a header block.
     * - If so, toggle that accordion open/closed.
     * - Ensure only one accordion can be open at a time.
     */
    const handleClick = (event) => {

        // If click is outside the editor return (cos firering also on ui elements)
        if (!event.target.closest('.wp-block-easy-architect-easy-accordion')) {
            return;
        }

        const store = select('core/block-editor');
        const selectedBlock = store.getSelectedBlockClientId();
        if (!selectedBlock) return;

        // Walk up the hierarchy from the selected block to the root
        const parents = store.getBlockParents(selectedBlock, true);
        const hierarchy = [selectedBlock].concat(parents);

        let header = false;
        let index = -1;

        for (const id of hierarchy) {
            if (id === clientId) break;

            const attributes = store.getBlockAttributes(id);
            if (!attributes) continue;

            if (isPanel(attributes)) return;

            if (!header && isHeader(attributes)) {
                header = true;
            } else if (isAccordion(attributes)) {
                index = store.getBlockIndex(id);
            }
        }

        if (!header || index === -1) return;

        const accordions = getAccordions();
        const isSame = index === activeIndex;
        const nextIndex = isSame ? null : index;

        // Close previously open accordion if it exists
        if (activeIndex !== null && accordions[activeIndex]) {
            closeAccordion(accordions[activeIndex]);
        }

        // Open the new one if it's not the same
        if (!isSame && accordions[index]) {
            openAccordion(accordions[index]);
        }

        // Update attributes + ref
        setAttributes({ activeIndex: nextIndex });
        activeIndexRef.current = nextIndex;
    };

    // --- Render -----------------------------------------------

    const blockProps = useBlockProps();

    const { children, ...innerBlocksProps } = useInnerBlocksProps(
        {
            ref: containerRef,
        },
        {
            template: TEMPLATE,
            renderAppender: false,
        }
    );

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Accordion Settings', 'easy-architect')}>
                    <RangeControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Animation speed (ms)', 'easy-architect')}
                        value={animationSpeed}
                        onChange={(value) =>
                            setAttributes({ animationSpeed: value })
                        }
                        min={100}
                        max={2000}
                        step={50}
                    />
                    <SelectControl
                        label={ __('Transition timing function', 'easy-architect') }
                        value={ transitionTiming }
                        options={ TRANSITION_TIMING_SELECT_OPTIONS }
                        onChange={(transitionTiming) => setAttributes({ transitionTiming })}
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                    />
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <div {...innerBlocksProps} onClick={handleClick}>
                    {children}
                </div>
            </div>
        </>
    );
}
