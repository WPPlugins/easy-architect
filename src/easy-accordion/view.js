/**
 * Frontend view.js — Easy Architect Accordions
 *
 * Keeps behavior identical to the editor:
 * - initialize panels according to data-active-index (no jump)
 * - clicking a header toggles that panel (open/close)
 * - only one panel open at a time
 * - toggle icon (if present) rotates
 */

document
	.querySelectorAll( '.wp-block-easy-architect-easy-accordion' )
	.forEach( ( container ) => {
		const animationSpeed =
			parseInt( container.dataset.animationSpeed, 10 ) || 400;
		const transitionTiming = container.dataset.transitionTiming || 'ease';

		// Parse activeIndex (null if unset)
		const raw = container.dataset.activeIndex;
		let activeIndex =
			typeof raw === 'string' && raw.trim() !== ''
				? parseInt( raw, 10 )
				: null;

		// Direct child blocks (each representing one accordion section)
		const items = Array.from( container.children ).filter( ( el ) =>
			el.classList.contains( 'wp-block-group' )
		);
		if ( ! items.length ) return;

		/**
		 * Helper: instantly position panel open/closed, then enable transitions
		 */
		const setPanelState = ( panel, toggle, open ) => {
			const height = panel.getBoundingClientRect().height;
			panel.style.marginTop = open ? '0' : `-${ height - 1 }px`;

			// Defer transition enabling so we don't animate the initial setup
			requestAnimationFrame( () => {
				panel.style.transition = `margin-top ${ animationSpeed }ms ${ transitionTiming }`;
				panel.style.display = 'block';
			} );

			if ( toggle ) {
				toggle.style.transform = open ? 'rotate(90deg)' : 'rotate(0)';
				requestAnimationFrame( () => {
					toggle.style.transition = `transform ${ animationSpeed }ms ${ transitionTiming }`;
				} );
			}
		};

		// --- Initialize open/closed state ---
		items.forEach( ( item, index ) => {
			const panel = item.querySelector( '.panel' );
			const toggle = item.querySelector( '.toggle' );
			if ( ! panel ) return;
			const isOpen = index === activeIndex;
			setPanelState( panel, toggle, isOpen );
		} );

		// --- Click to toggle ---
		items.forEach( ( item, index ) => {
			const header = item.querySelector( '.header' );
			if ( ! header ) return;

			header.addEventListener( 'click', () => {
				const wasOpen = activeIndex === index;
				activeIndex = wasOpen ? null : index;

				// Batch DOM reads/writes for smoother animation
				requestAnimationFrame( () => {
					items.forEach( ( a, i ) => {
						const p = a.querySelector( '.panel' );
						const t = a.querySelector( '.toggle' );
						if ( ! p ) return;

						const open = i === activeIndex;
						const h = p.getBoundingClientRect().height;
						p.style.marginTop = open ? '0' : `-${ h - 1 }px`;
						if ( t )
							t.style.transform = open
								? 'rotate(90deg)'
								: 'rotate(0)';
					} );
				} );
			} );
		} );

		// --- Keep closed panels in sync on resize ---
		const observers = items
			.map( ( item, index ) => {
				const panel = item.querySelector( '.panel' );
				if ( ! panel ) return null;

				const obs = new ResizeObserver( () => {
					if ( index !== activeIndex ) {
						const height = panel.getBoundingClientRect().height;
						const prev = panel.style.transition;
						panel.style.transition = 'none';
						panel.style.marginTop = `-${ height - 1 }px`;
						requestAnimationFrame( () => {
							panel.style.transition =
								prev ||
								`margin-top ${ animationSpeed }ms ${ transitionTiming }`;
						} );
					}
				} );

				obs.observe( panel );
				return obs;
			} )
			.filter( Boolean );

		// --- Cleanup ---
		window.addEventListener( 'beforeunload', () => {
			observers.forEach( ( o ) => o.disconnect() );
		} );
	} );
