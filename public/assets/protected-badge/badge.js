/* Ported from the FFL Firewall plugin. FFLFW-WOO-FLOAT-BADGE: timing and behavior of the floating badge. The timing is fixed (no setting).
   Waits for the page, then 1.5 s later slides out over 0.4 s, stays open 8 s (paused while the pointer or keyboard focus
   is on it), then collapses to the shield tab. At 768px and up, a click, tap, Enter or Space on the tab reopens it and
   a click on the shield collapses it. Under 768px both are links to the Big Board and the click is not intercepted.
   A touch pointer does not count as hover. Escape collapses it; hover does not open it. Reduced motion starts collapsed.
   The tab fades out while it would sit on a full-width or pinned button, such as a sticky Add to cart bar. */
( function () {
	'use strict';
	var root = document.getElementById( 'fflfw-badge' );
	if ( ! root ) {
		return;
	}
	var card = root.querySelector( '.fflfw-badge__card' );
	var shield = root.querySelector( '.fflfw-badge__shield' );
	var tab = root.querySelector( '.fflfw-badge__tab' );
	if ( ! card || ! shield || ! tab ) {
		return;
	}
	card.inert = true;
	card.id = 'fflfw-badge-card';
	tab.setAttribute( 'aria-controls', card.id );
	var STORAGE_KEY = 'fflfw_shield_state';
	function loadState() {
		try {
			var value = window.localStorage.getItem( STORAGE_KEY );
			return value === 'collapsed' || value === 'expanded' ? value : null;
		} catch ( e ) {
			return null;
		}
	}
	function setHtmlState( value ) {
		var h = document.documentElement.classList;
		h.toggle( 'fflfw-shield-collapsed', value === 'collapsed' );
		h.toggle( 'fflfw-shield-expanded', value === 'expanded' );
	}
	function saveState( value ) {
		setHtmlState( value );
		try {
			window.localStorage.setItem( STORAGE_KEY, value );
		} catch ( e ) {}
	}
	var OPEN_DELAY = 1500;
	var OPEN_FOR = 8000;
	var reduce = !! ( window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches );
	var state = 'wait';
	var timer = null;
	var remaining = OPEN_FOR;
	var started = 0;
	var hover = false;
	var focus = false;

	function set( next ) {
		state = next;
		card.inert = 'open' !== next;
		root.setAttribute( 'data-state', next );
		tab.setAttribute( 'aria-expanded', 'open' === next ? 'true' : 'false' );
		shield.setAttribute( 'aria-expanded', 'open' === next ? 'true' : 'false' );
	}
	function clear() {
		if ( timer ) {
			window.clearTimeout( timer );
			timer = null;
		}
	}
	function run() {
		clear();
		started = Date.now();
		timer = window.setTimeout( function () {
			timer = null;
			collapse();
		}, remaining );
	}
	function open() {
		set( 'open' );
		remaining = OPEN_FOR;
		check();
		if ( ! hover && ! focus ) {
			run();
		}
	}
	function collapse() {
		clear();
		saveState( 'collapsed' );
		var hadFocus = card.contains( document.activeElement );
		set( 'collapsed' );
		check();
		if ( hadFocus ) {
			tab.focus();
		}
	}
	function pause() {
		if ( 'open' === state && timer ) {
			remaining = Math.max( 0, remaining - ( Date.now() - started ) );
			clear();
		}
	}
	function resume() {
		if ( 'open' === state && ! timer && ! hover && ! focus ) {
			run();
		}
	}

	function narrow() {
		return !!( window.matchMedia && window.matchMedia( '(max-width: 767.98px)' ).matches );
	}
	function touchPointer( e ) {
		return !!( e && 'touch' === e.pointerType );
	}
	card.addEventListener( 'pointerenter', function ( e ) {
		if ( touchPointer( e ) ) {
			return;
		}
		hover = true;
		pause();
	} );
	card.addEventListener( 'pointerleave', function ( e ) {
		if ( touchPointer( e ) ) {
			return;
		}
		hover = false;
		resume();
	} );
	card.addEventListener( 'focusin', function () { focus = true; pause(); } );
	card.addEventListener( 'focusout', function () { focus = false; resume(); } );
	shield.addEventListener( 'click', function ( e ) {
		if ( narrow() ) {
			return;
		}
		e.preventDefault();
		collapse();
	} );
	tab.addEventListener( 'click', function ( e ) {
		if ( narrow() ) {
			return;
		}
		e.preventDefault();
		saveState( 'expanded' );
		open();
		shield.focus();
	} );
	tab.addEventListener( 'keydown', function ( e ) {
		if ( ' ' !== e.key && 'Spacebar' !== e.key ) {
			return;
		}
		if ( narrow() ) {
			return;
		}
		e.preventDefault();
		saveState( 'expanded' );
		open();
		shield.focus();
	} );
	document.addEventListener( 'keydown', function ( e ) {
		if ( ( 'Escape' === e.key || 'Esc' === e.key ) && 'open' === state ) {
			collapse();
		}
	} );

	// Keep the badge off pinned controls, mobile calls to action and consent UI.
	function overlap( a, b ) {
		return a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0 &&
			a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
	}
	function visible( el ) {
		var s = window.getComputedStyle( el );
		return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat( s.opacity ) !== 0;
	}
	var consentSelector = '[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[id*="onetrust" i],[class*="cky-" i],[role="dialog"],[role="alertdialog"],dialog[open]';
	function consentHits( r ) {
		var all = document.querySelectorAll( consentSelector );
		for ( var i = 0; i < all.length; i++ ) {
			var el = all[ i ];
			if ( root.contains( el ) ) { continue; }
			var key = ( el.id || '' ) + ' ' + ( typeof el.className === 'string' ? el.className : '' );
			var dialog = el.tagName === 'DIALOG' || el.getAttribute( 'role' ) === 'dialog' || el.getAttribute( 'role' ) === 'alertdialog';
			if ( dialog && ! /cookie|consent|cky-|onetrust/i.test( key + ' ' + ( el.textContent || '' ).slice( 0, 1000 ) ) ) { continue; }
			if ( ! overlap( r, el.getBoundingClientRect() ) || ! visible( el ) ) { continue; }
			for ( var n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement ) {
				var pos = window.getComputedStyle( n ).position;
				if ( dialog || pos === 'fixed' || pos === 'sticky' ) { return true; }
			}
		}
		return false;
	}
	function check() {
		if ( 'collapsed' !== state && 'open' !== state ) {
			return;
		}
		var el = 'open' === state ? card : tab;
		var rr = root.getBoundingClientRect();
		var w = el.offsetWidth, h = el.offsetHeight;
		if ( ! w ) { return; }
		// Measure the resting corner so the result does not depend on the slide animation.
		var r = { left: rr.right - w, right: rr.right, top: rr.bottom - h, bottom: rr.bottom, width: w, height: h };
		var hit = false;
		if ( 'collapsed' === state ) {
			var pts = [
				[ r.left + w / 2, r.top + h / 2 ],
				[ r.left + 4, r.top + 4 ],
				[ r.right - 4, r.top + 4 ],
				[ r.left + 4, r.bottom - 4 ],
				[ r.right - 4, r.bottom - 4 ]
			];
			for ( var i = 0; i < pts.length && ! hit; i++ ) {
				var list = document.elementsFromPoint ? document.elementsFromPoint( pts[ i ][ 0 ], pts[ i ][ 1 ] ) : [];
				for ( var j = 0; j < list.length && ! hit; j++ ) {
					var under = list[ j ];
					if ( root.contains( under ) || under === document.documentElement || under === document.body ) { continue; }
					for ( var n = under; n && n !== document.body && n !== document.documentElement; n = n.parentElement ) {
						var pos = window.getComputedStyle( n ).position;
						if ( ( 'fixed' === pos || 'sticky' === pos ) &&
							( n.getBoundingClientRect().width >= window.innerWidth * 0.9 || pinned( n ) ) ) {
							hit = true;
							break;
						}
					}
				}
			}
		}
		if ( ! hit && narrow() ) {
			var controls = document.querySelectorAll( '#pricing a, #pricing button, a.btn, button, [role="button"], input[type="submit"], input[type="button"]' );
			for ( var k = 0; k < controls.length; k++ ) {
				var c = controls[ k ];
				if ( ! root.contains( c ) && overlap( r, c.getBoundingClientRect() ) && visible( c ) ) {
					hit = true;
					break;
				}
			}
		}
		// CoriolisAgency.com: keep the badge off its contact forms, SHOT Show calls to action and ticker.
		if ( ! hit ) {
			var ca = document.querySelectorAll( '.cr-formcol, form, #nav-drawer:not([hidden]), [data-threat-desk-ticker], a[href*="calendly.com/coriolisagency/shot-show-meeting"]' );
			for ( var m = 0; m < ca.length; m++ ) {
				if ( ! root.contains( ca[ m ] ) && overlap( r, ca[ m ].getBoundingClientRect() ) && visible( ca[ m ] ) ) {
					hit = true;
					break;
				}
			}
		}
		if ( ! hit ) {
			// The homepage SHOT Show call to action is drawn into the slide image.
			var shots = document.querySelectorAll( '[data-hero-slider] .hero-slider__shot-image' );
			for ( var q = 0; q < shots.length; q++ ) {
				var ir = shots[ q ].getBoundingClientRect();
				var cta = {
					left: ir.left + ir.width * ( 90 / 1499 ),
					right: ir.left + ir.width * ( 812 / 1499 ),
					top: ir.top + ir.height * ( 782 / 1059 ),
					bottom: ir.top + ir.height * ( 902 / 1059 )
				};
				cta.width = cta.right - cta.left;
				cta.height = cta.bottom - cta.top;
				if ( overlap( r, cta ) && visible( shots[ q ] ) ) { hit = true; break; }
			}
			var heroes = document.querySelectorAll( '[data-hero-slider]' );
			for ( var z = 0; z < heroes.length && ! hit; z++ ) {
				var section = heroes[ z ].closest( 'section' );
				if ( ! section ) { continue; }
				var links = section.querySelectorAll( 'a.inline-flex' );
				for ( var y = 0; y < links.length; y++ ) {
					if ( overlap( r, links[ y ].getBoundingClientRect() ) && visible( links[ y ] ) ) { hit = true; break; }
				}
			}
		}
		if ( ! hit && narrow() ) {
			var mobileCtas = document.querySelectorAll( 'main a.inline-flex, main a[class*="btn"], main a[class*="cta"], header a, header button' );
			for ( var u = 0; u < mobileCtas.length; u++ ) {
				if ( ! root.contains( mobileCtas[ u ] ) && overlap( r, mobileCtas[ u ].getBoundingClientRect() ) && visible( mobileCtas[ u ] ) ) {
					hit = true;
					break;
				}
			}
		}
		if ( hit ) {
			root.setAttribute( 'data-covered', '1' );
		} else {
			root.removeAttribute( 'data-covered' );
		}
		if ( consentHits( r ) ) {
			root.setAttribute( 'data-consent', '1' );
		} else {
			root.removeAttribute( 'data-consent' );
		}
	}
	window.addEventListener( 'scroll', check, { passive: true } );
	window.addEventListener( 'resize', check );
	window.setInterval( check, 500 );

	function restore( value ) {
		if ( value === 'collapsed' ) {
			set( 'collapsed' );
			check();
			return true;
		}
		if ( value === 'expanded' ) {
			open();
			return true;
		}
		return false;
	}
	function start() {
		if ( restore( loadState() ) ) {
			return;
		}
		if ( reduce ) {
			set( 'collapsed' );
			check();
			return;
		}
		window.setTimeout( function () {
			if ( 'wait' === state && ! restore( loadState() ) ) {
				open();
			}
		}, OPEN_DELAY );
	}
	window.addEventListener( 'pageshow', function ( e ) {
		if ( e.persisted ) {
			var value = loadState();
			if ( value === 'collapsed' && state !== 'collapsed' ) {
				collapse();
			} else if ( value === 'expanded' && state !== 'open' ) {
				open();
			}
		}
	});
	if ( loadState() || 'complete' === document.readyState ) {
		start();
	} else {
		window.addEventListener( 'load', start );
	}
}() );