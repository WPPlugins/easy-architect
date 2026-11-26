import { useEffect } from '@wordpress/element';

type TriggerContext = {
	event: Event;
	target: Element;
	root: HTMLElement;
};

type UseTriggerOptions = {
	preventDefault?: boolean;
	stopPropagation?: boolean;
	capture?: boolean;
	keys?: string | string[];
};

/**
 * Generic event delegation hook for WordPress blocks
 *
 * Attaches event listeners to a root element and triggers actions when events
 * occur on elements matching the selector. Uses event delegation for performance.
 *
 * @param ref                     React ref to the root element
 * @param selector                CSS selector for target elements (uses closest())
 * @param action                  Callback function receiving { event, target, root }
 * @param events                  Array of event names to listen for (default: ['click'])
 * @param options                 Configuration options
 * @param options.preventDefault  Prevent default event behavior (default: true)
 * @param options.stopPropagation Stop event bubbling (default: false)
 * @param options.capture         Use capture phase (default: true)
 * @param options.keys            Filter keydown events by specific keys (e.g., ['Enter', 'ArrowLeft'])
 *
 * @example
 * // Click handler
 * useTrigger(ref, '.button', handleClick);
 *
 * @example
 * // Click + keyboard navigation
 * useTrigger(ref, '.slider-prev', slideLeft, ['click', 'keydown'], { keys: ['ArrowLeft'] });
 *
 * @example
 * // Custom event configuration
 * useTrigger(ref, '.item', handleHover, ['mouseenter', 'mouseleave'], {
 *   preventDefault: false,
 *   stopPropagation: true
 * });
 */
export function useTrigger(
	ref: { current: HTMLElement | null },
	selector: string,
	action: ( ctx: TriggerContext ) => void,
	events: Array< keyof HTMLElementEventMap > = [ 'click' ],
	options: UseTriggerOptions = {}
) {
	const {
		preventDefault = true,
		stopPropagation = false,
		capture = true,
		keys,
	} = options;

	const keysDep = Array.isArray( keys ) ? keys.join( '|' ) : keys ?? '';

	useEffect( () => {
		const root = ref?.current;

		if ( ! root || ! selector || typeof action !== 'function' ) {
			return;
		}

		const cleanups: Array< () => void > = [];

		const handler = ( e: Event & { key?: string } ) => {
			const target = ( e.target as Element | null )?.closest( selector );
			if ( ! target ) {
				return;
			}

			// Only apply key filtering to keyboard events
			if ( keys && e.type === 'keydown' ) {
				const list = Array.isArray( keys ) ? keys : [ keys ];
				if ( ! list.includes( e.key ?? '' ) ) {
					return;
				}
			}

			if ( preventDefault ) {
				e.preventDefault();
			}
			if ( stopPropagation ) {
				e.stopPropagation();
			}

			action( { event: e, target, root } );
		};

		events.forEach( ( eventName ) => {
			root.addEventListener( eventName, handler, capture );
			cleanups.push( () =>
				root.removeEventListener( eventName, handler, capture )
			);
		} );

		return () => cleanups.forEach( ( fn ) => fn() );
	}, [
		ref,
		selector,
		action,
		events.join( '|' ),
		preventDefault,
		stopPropagation,
		capture,
		keysDep,
	] );
}
