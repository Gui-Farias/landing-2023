/**
 * Site-wide motion layer (GSAP + ScrollTrigger + SplitText + DrawSVG).
 *
 * Rules this file follows:
 * - Never changes content: it only animates elements that already exist.
 * - Only splits text that never changes at runtime (names, project titles, e-mail).
 *   Translated strings are animated as whole elements, so switching language keeps working.
 * - Everything lives inside gsap.matchMedia, so `prefers-reduced-motion: reduce`
 *   reverts every animation and leaves the page exactly as it was.
 */
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

// Performance:
// - Big elements animate on their own GPU layer (GSAP's default force3D: 'auto', plus a
//   permanent will-change for scroll-linked tweens, see `scrubbed`).
// - Many small pieces (split letters, icons, list items) animate with 2D transforms
//   (`force3D: false`) so dozens of short-lived layers don't stall the compositor.
// - ignoreMobileResize: the mobile address bar showing/hiding no longer recalculates every trigger.
ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true });

/**
 * "Lite" mode (touch screens, narrow viewports, low-end devices, data saver):
 * same choreography, but only transform/opacity (no clip-path repaints) and no scroll-scrubbed parallax.
 */
let lite = false;

function isLowEnd() {
	const nav = navigator as Navigator & {
		deviceMemory?: number;
		connection?: { saveData?: boolean };
	};
	return (
		(nav.hardwareConcurrency ?? 8) <= 2 ||
		(nav.deviceMemory ?? 8) <= 2 ||
		nav.connection?.saveData === true
	);
}

const EASE = 'power3.out';
const CLEAR = 'transform,opacity,visibility,clipPath,willChange';

type Scope = Document | Element;

const all = <T extends Element = HTMLElement>(selector: string, scope: Scope = document) =>
	Array.from(scope.querySelectorAll<T & HTMLElement>(selector));
const one = <T extends Element = HTMLElement>(selector: string, scope: Scope = document) =>
	scope.querySelector<T & HTMLElement>(selector);

function onEnter(trigger: Element, start = 'top 82%') {
	return {
		trigger,
		start,
		once: true,
		// Jumped past it (menu link, fast fling, reload mid-page): show the final state at once
		// instead of running animations nobody can see.
		onEnter(self) {
			if (Math.abs(self.getVelocity()) > 3500 || trigger.getBoundingClientRect().bottom < 0) {
				self.animation?.progress(1);
			}
		}
	} satisfies ScrollTrigger.Vars;
}

/** Scroll-linked tweens keep their element on its own GPU layer for as long as they live. */
function scrubbed(targets: Element | Element[]) {
	gsap.set(targets, { willChange: 'transform' });
}

/** Horizontal "power-on" wipe for headings (works for any translated text). */
function wipe(targets: Element | Element[] | null, vars: gsap.TweenVars = {}) {
	if (!targets || (Array.isArray(targets) && !targets.length)) return gsap.timeline();
	if (lite) {
		return gsap.from(targets, {
			x: -24,
			autoAlpha: 0,
			duration: 0.7,
			ease: 'expo.out',
			clearProps: CLEAR,
			...vars
		});
	}
	return gsap.fromTo(
		targets,
		{ clipPath: 'inset(-25% 100% -25% -2%)', x: -24, autoAlpha: 0 },
		{
			clipPath: 'inset(-25% -2% -25% -2%)',
			x: 0,
			autoAlpha: 1,
			duration: 0.9,
			ease: 'expo.out',
			clearProps: CLEAR,
			...vars
		}
	);
}

/** Letters rise out of a mask. Only for text that never changes at runtime. */
function letters(el: HTMLElement | null, vars: gsap.TweenVars = {}) {
	if (!el) return gsap.timeline();
	const split = SplitText.create(el, { type: 'words,chars', mask: 'words', aria: 'auto' });
	return gsap.from(split.chars, {
		force3D: false,
		yPercent: 115,
		rotate: 8,
		duration: 0.8,
		ease: 'expo.out',
		stagger: 0.025,
		...vars
	});
}

function rise(targets: Element[] | Element | null, vars: gsap.TweenVars = {}) {
	if (!targets || (Array.isArray(targets) && !targets.length)) return gsap.timeline();
	return gsap.from(targets, {
		y: 32,
		autoAlpha: 0,
		duration: 0.7,
		ease: EASE,
		stagger: 0.1,
		clearProps: CLEAR,
		...vars
	});
}

function pop(targets: Element[] | null, vars: gsap.TweenVars = {}) {
	if (!targets || !targets.length) return gsap.timeline();
	return gsap.from(targets, {
		force3D: false,
		y: 18,
		scale: 0.6,
		autoAlpha: 0,
		duration: 0.5,
		ease: 'back.out(2.2)',
		stagger: 0.07,
		clearProps: CLEAR,
		...vars
	});
}

/* ------------------------------------------------------------------ */
/* Load sequence                                                       */
/* ------------------------------------------------------------------ */

function assembleLogo(logo: Element) {
	const tl = gsap.timeline();
	const glint = one('.logo-glint', logo);

	// Both faces hinge on the vertical seam in the SVG's 614 × 706 viewBox.
	tl.from(
		all('.logo-g, .logo-f', logo),
		{
			svgOrigin: '307 354',
			scaleX: 0.04,
			y: (i) => (i ? -124 : 124),
			opacity: 0,
			stagger: 0.09,
			duration: 0.68,
			ease: 'power3.inOut',
			clearProps: 'transform,opacity'
		},
		0
	).from(
		one('.logo-top', logo),
		{
			svgOrigin: '307 178',
			scaleY: 0.04,
			y: -120,
			opacity: 0,
			duration: 0.54,
			ease: 'back.out(1.35)',
			clearProps: 'transform,opacity'
		},
		0.38
	);

	// A single highlight runs up the seam and around the rim as it locks in.
	if (glint) {
		tl.fromTo(
			glint,
			{ drawSVG: '0% 0%', opacity: 0 },
			{ drawSVG: '0% 20%', opacity: 0.85, duration: 0.16, ease: 'power1.in' },
			0.65
		)
			.to(glint, { drawSVG: '80% 100%', duration: 0.46, ease: 'none' })
			.to(glint, { drawSVG: '100% 100%', opacity: 0, duration: 0.16, ease: 'power1.out' });
	}
	return tl.duration(tl.duration() - 0.1);
}

function intro(wide: boolean, canvas: boolean) {
	const tl = gsap.timeline({ defaults: { ease: EASE } });
	const hero = one('.hero');

	const logo = one('.header-shell .header__logo');
	if (logo) tl.add(assembleLogo(logo), 0);

	const navTargets = wide
		? all(
				'.header-shell .nav-main__item, .header-shell .nav-main__controls li, .header-shell .nav-main__controls > button'
			)
		: all('.header-shell .nav-main__toggle');
	if (navTargets.length) {
		tl.from(
			navTargets,
			{ y: -28, autoAlpha: 0, duration: 0.5, stagger: 0.06, clearProps: CLEAR },
			0.15
		);
	}

	if (hero) {
		const title = one<HTMLElement>('.hero__title', hero);
		if (title && !title.classList.contains('visually-hidden')) {
			const split = SplitText.create(title, { type: 'words,chars', mask: 'words', aria: 'auto' });
			tl.from(
				split.chars,
				{
					force3D: false,
					yPercent: 120,
					rotate: 10,
					duration: 0.9,
					ease: 'expo.out',
					stagger: 0.035
				},
				0.2
			);
		}

		const subtitle = one('h2', hero);
		tl.add(wipe(subtitle, { duration: 1.2 }), canvas ? 1.1 : 0.7);

		tl.fromTo(
			hero,
			{ '--chip-s': 0, '--chip-r': -120 },
			{ '--chip-s': 1, '--chip-r': 0, duration: 1.3, ease: 'back.out(1.6)' },
			0.3
		);
	}

	const whatsapp = one('a.floating');
	if (whatsapp) {
		tl.from(
			whatsapp,
			{ y: 120, scale: 0.5, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.8)', clearProps: CLEAR },
			canvas ? 1.6 : 1.1
		);
	}

	return tl;
}

function heroScroll() {
	const hero = one('.hero');
	if (!hero) return;

	// The chips drift apart and turn while the hero leaves the screen.
	if (!lite)
		gsap.fromTo(
			hero,
			{ '--chip-a-y': 0, '--chip-b-y': 0, '--chip-a-turn': 0, '--chip-b-turn': 0 },
			{
				'--chip-a-y': -140,
				'--chip-b-y': 180,
				'--chip-a-turn': -35,
				'--chip-b-turn': 45,
				ease: 'none',
				scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 }
			}
		);
}

function scrollProgress() {
	const bar = one('.scroll-progress');
	if (!bar) return;
	scrubbed(bar);
	gsap.fromTo(
		bar,
		{ scaleX: 0 },
		{
			scaleX: 1,
			ease: 'none',
			scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
		}
	);
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function about() {
	const section = one('#about');
	if (!section) return;

	const bio = one('.about__bio', section);
	if (bio) {
		const tl = gsap.timeline({ scrollTrigger: onEnter(bio) });
		if (lite) {
			tl.from(bio, { y: 40, autoAlpha: 0, duration: 0.8, ease: EASE, clearProps: CLEAR });
		} else {
			tl.fromTo(
				bio,
				{ clipPath: 'inset(0% 100% 0% 0%)', willChange: 'transform' },
				{ clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', clearProps: CLEAR }
			);
		}
		tl.fromTo(
			one('.bio', bio),
			{ '--bio-line': 0 },
			{ '--bio-line': 1, duration: 0.8, ease: 'power2.inOut' },
			0.5
		)
			.add(letters(one('#about-heading', bio)), 0.55)
			.add(rise(all('.paragraphy, .btn', bio), { stagger: 0.12 }), 0.75);
	}

	const photo = one('.about__photo .gui-photo', section);
	if (photo) {
		gsap.from(photo, {
			opacity: 0,
			duration: 0.7,
			ease: 'power1.out',
			clearProps: 'opacity',
			scrollTrigger: onEnter(photo, 'top 85%')
		});
	}

	const socials = all('.about__photo .social-menu__item', section);
	if (socials.length) pop(socials, { scrollTrigger: onEnter(socials[0], 'top 92%') });
}

function skills() {
	const section = one('.skills');
	if (!section) return;

	wipe(one('#skills-heading', section), { scrollTrigger: onEnter(section) });

	const buttons = all('.skills__categories button', section);
	if (buttons.length) {
		rise(buttons, { y: 20, stagger: 0.08, scrollTrigger: onEnter(section, 'top 78%') });
	}

	const wheel = one('.skills-wheel', section);
	if (wheel) {
		const tl = gsap.timeline({ scrollTrigger: onEnter(wheel, 'top 80%') });
		tl.from(wheel, {
			rotate: -75,
			scale: 0.7,
			autoAlpha: 0,
			duration: 1.2,
			ease: 'expo.out',
			clearProps: CLEAR
		})
			.from(
				all('.skills-wheel__arc', wheel),
				{ drawSVG: '50% 50%', duration: 0.8, ease: 'power2.inOut', stagger: 0.15 },
				0.15
			)
			.from(all('text', wheel), { autoAlpha: 0, duration: 0.4, stagger: 0.12 }, 0.6)
			.from(
				all('.skills-wheel__icon', wheel),
				{
					force3D: false,
					scale: 0,
					autoAlpha: 0,
					duration: 0.35,
					ease: 'back.out(2.5)',
					stagger: 0.025,
					clearProps: CLEAR
				},
				0.55
			);
	}

	// Progress bars of the panel that is visible when the section arrives (mobile shows one by default).
	const fills = all('.skills-panel:not(.skills-panel--inactive) .skills-panel__fill', section);
	if (fills.length) {
		gsap.from(fills, {
			scaleX: 0,
			force3D: false,
			duration: 1,
			ease: 'power3.inOut',
			stagger: 0.08,
			clearProps: 'transform',
			scrollTrigger: onEnter(fills[0], 'top 90%')
		});
	}
}

function services() {
	const section = one('#services');
	if (!section) return;

	const tl = gsap.timeline({ scrollTrigger: onEnter(section) });
	tl.add(wipe(one('#services-heading', section)), 0)
		.add(rise(all('.paragraphy', section)), 0.25)
		.from(
			all('.section-text__item', section),
			{
				force3D: false,
				x: -40,
				autoAlpha: 0,
				duration: 0.5,
				ease: EASE,
				stagger: 0.08,
				clearProps: CLEAR
			},
			0.45
		);
}

function work() {
	const section = one('#work');
	if (!section) return;

	const heading = one<HTMLElement>('#work-heading', section);
	if (heading) {
		const tl = gsap.timeline({ scrollTrigger: onEnter(heading) });
		tl.add(wipe(heading), 0).fromTo(
			heading,
			{ '--medal-s': 0, '--medal-r': -160 },
			{ '--medal-s': 1, '--medal-r': 0, duration: 1.1, ease: 'back.out(1.7)' },
			0.1
		);
		// A slow swing of the medal tied to scroll.
		if (!lite)
			gsap.fromTo(
				heading,
				{ '--medal-swing': -14 },
				{
					'--medal-swing': 14,
					ease: 'none',
					scrollTrigger: { trigger: heading, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
				}
			);
	}

	for (const project of all('.project', section)) {
		const invert = project.classList.contains('project-invert');
		const image = one('.project__image', project);
		const [pc, mobile] = image ? all('img', image) : [];
		const tl = gsap.timeline({ scrollTrigger: onEnter(project, 'top 78%') });

		if (pc && lite) {
			tl.from(pc, { y: 50, autoAlpha: 0, duration: 0.8, ease: EASE, clearProps: CLEAR }, 0);
		} else if (pc) {
			tl.fromTo(
				pc,
				{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 },
				{
					clipPath: 'inset(0% 0% 0% 0%)',
					scale: 1,
					duration: 1.1,
					ease: 'expo.inOut',
					clearProps: 'clipPath'
				},
				0
			);
		}
		if (mobile) {
			tl.from(
				mobile,
				{ y: 90, rotate: invert ? -8 : 8, autoAlpha: 0, duration: 1, ease: 'expo.out' },
				0.45
			);
		}
		tl.add(letters(one('.title', project), { stagger: 0.03 }), 0.2).add(
			rise(all('.paragraphy, .btn', project))!,
			0.45
		);

		const triangles = one('.project__triangles img', project);
		if (triangles) tl.from(triangles, { autoAlpha: 0, duration: 0.9 }, 0.8);

		// Depth: the phone mock-up travels faster than the desktop one.
		if (!lite && mobile) {
			scrubbed(mobile);
			gsap.fromTo(
				mobile,
				{ yPercent: 18 },
				{
					yPercent: -18,
					ease: 'none',
					scrollTrigger: { trigger: project, start: 'top bottom', end: 'bottom top', scrub: true }
				}
			);
		}
		if (!lite && pc) {
			scrubbed(pc);
			gsap.fromTo(
				pc,
				{ yPercent: 4 },
				{
					yPercent: -4,
					ease: 'none',
					scrollTrigger: { trigger: project, start: 'top bottom', end: 'bottom top', scrub: true }
				}
			);
		}
	}
}

function contact() {
	const section = one('#contact');
	if (!section) return;

	const tl = gsap.timeline({ scrollTrigger: onEnter(section, 'top 75%') });
	tl.add(wipe(one('#contact-heading', section)), 0)
		.add(wipe(one('#contact-form-heading', section)), 0.2)
		.add(rise(all('.contact__content .paragraphy', section)), 0.35)
		.add(rise(all('.form > *', section), { stagger: 0.12 }), 0.45);

	const social = one('.contact__social', section);
	if (social) {
		const stl = gsap.timeline({ scrollTrigger: onEnter(social, 'top 85%') });
		stl
			.add(wipe(one('.title', social)), 0)
			.from(
				one('.contact__eu', social),
				{
					scale: 0.4,
					rotate: -25,
					autoAlpha: 0,
					duration: 0.9,
					ease: 'back.out(1.8)',
					clearProps: CLEAR
				},
				0.15
			)
			.add(pop(all('.social-menu__item', social)), 0.4);
	}
}

function footer() {
	const el = one('.footer');
	if (!el) return;

	const tl = gsap.timeline({ scrollTrigger: onEnter(el, 'top 88%') });
	const logo = one('.header__logo', el);
	if (logo) tl.add(assembleLogo(logo), 0);
	tl.add(letters(one('.footer__email a', el), { stagger: 0.018 }), 0.2)
		.fromTo(
			one('.footer__email', el),
			{ '--footer-line-v': 0, '--footer-line-h': 0 },
			{
				'--footer-line-v': 1,
				'--footer-line-h': 1,
				duration: 0.9,
				ease: 'power2.inOut',
				stagger: 0.2
			},
			0.5
		)
		.add(rise(one('.footer__copy', el)), 0.8);

	const triangles = one('.footer__triangles img', el);
	if (triangles) tl.from(triangles, { autoAlpha: 0, duration: 1.1 }, 0.3);
}

/** The decorative triangles spin forever in CSS: pause them while they are off screen. */
function pauseOffscreen() {
	const items = all('.project__triangles img, .footer__triangles img');
	for (const img of items) {
		img.style.animationPlayState = 'paused';
		ScrollTrigger.create({
			trigger: img.parentElement ?? img,
			start: 'top bottom',
			end: 'bottom top',
			onToggle: (self) => {
				img.style.animationPlayState = self.isActive ? 'running' : 'paused';
			}
		});
	}
	return () => items.forEach((img) => img.style.removeProperty('animation-play-state'));
}

/* ------------------------------------------------------------------ */
/* Pointer feedback (mouse / trackpad only)                            */
/* ------------------------------------------------------------------ */

function pointer() {
	const cleanups: (() => void)[] = [];
	const listen = <K extends keyof HTMLElementEventMap>(
		el: HTMLElement | Window,
		type: K,
		handler: (event: HTMLElementEventMap[K]) => void
	) => {
		el.addEventListener(type, handler as EventListener, { passive: true });
		cleanups.push(() => el.removeEventListener(type, handler as EventListener));
	};

	// Project mock-ups tilt in 3D with the cursor; the phone floats above the desktop.
	for (const image of all('.project__image')) {
		const mobile = one('.project__image-mobile', image);
		gsap.set(image, { transformPerspective: 900 });
		const rotX = gsap.quickTo(image, 'rotationX', { duration: 0.6, ease: 'power3.out' });
		const rotY = gsap.quickTo(image, 'rotationY', { duration: 0.6, ease: 'power3.out' });
		const shiftX = mobile ? gsap.quickTo(mobile, 'x', { duration: 0.6, ease: 'power3.out' }) : null;
		listen(image, 'pointermove', (event) => {
			const rect = image.getBoundingClientRect();
			const px = (event.clientX - rect.left) / rect.width - 0.5;
			const py = (event.clientY - rect.top) / rect.height - 0.5;
			rotY(px * 10);
			rotX(py * -8);
			shiftX?.(px * 24);
		});
		listen(image, 'pointerleave', () => {
			rotX(0);
			rotY(0);
			shiftX?.(0);
		});
	}

	// Hero chips follow the cursor lightly.
	const hero = one('.hero');
	if (hero) {
		gsap.set(hero, { '--chip-a-mx': 0, '--chip-a-my': 0, '--chip-b-mx': 0, '--chip-b-my': 0 });
		const ax = gsap.quickTo(hero, '--chip-a-mx', { duration: 1.2, ease: 'power3.out' });
		const ay = gsap.quickTo(hero, '--chip-a-my', { duration: 1.2, ease: 'power3.out' });
		const bx = gsap.quickTo(hero, '--chip-b-mx', { duration: 1.4, ease: 'power3.out' });
		const by = gsap.quickTo(hero, '--chip-b-my', { duration: 1.4, ease: 'power3.out' });
		listen(window, 'pointermove', (event) => {
			if (window.scrollY > window.innerHeight) return;
			const px = event.clientX / window.innerWidth - 0.5;
			const py = event.clientY / window.innerHeight - 0.5;
			ax(px * -40);
			ay(py * -30);
			bx(px * 50);
			by(py * 40);
		});
	}

	return () => cleanups.forEach((cleanup) => cleanup());
}

/* ------------------------------------------------------------------ */
/* Mobile menu: items cascade in each time the drawer opens            */
/* ------------------------------------------------------------------ */

function mobileMenu() {
	const toggle = one('.nav-main__toggle');
	const panel = one('#main-menu-panel');
	if (!toggle || !panel) return;

	const observer = new MutationObserver(() => {
		if (toggle.getAttribute('aria-expanded') !== 'true') return;
		gsap.from(all('.nav-main__item, .nav-main__controls > *', panel), {
			force3D: false,
			x: 40,
			autoAlpha: 0,
			duration: 0.4,
			ease: EASE,
			stagger: 0.05,
			delay: 0.08,
			clearProps: CLEAR
		});
	});
	observer.observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
	return () => observer.disconnect();
}

/* ------------------------------------------------------------------ */

export function initMotion() {
	const root = document.documentElement;
	const release = () => root.classList.remove('motion-pending');
	const mm = gsap.matchMedia();

	mm.add(
		{
			motion: '(prefers-reduced-motion: no-preference)',
			wide: '(min-width: 960px)',
			canvas: '(min-width: 828px)',
			fine: '(hover: hover) and (pointer: fine)'
		},
		(context) => {
			const { motion, wide, canvas, fine } = context.conditions as Record<string, boolean>;
			if (!motion) {
				release();
				return;
			}
			lite = !fine || !canvas || isLowEnd();

			intro(wide, canvas);
			release();
			scrollProgress();
			heroScroll();
			about();
			skills();
			services();
			work();
			contact();
			footer();

			const stopTriangles = pauseOffscreen();
			const stopMenu = wide ? undefined : mobileMenu();
			const stopPointer = lite ? undefined : pointer();

			return () => {
				stopTriangles();
				stopMenu?.();
				stopPointer?.();
			};
		}
	);

	// Content can change height (language switch, skills panel, lazy images).
	// Re-measure triggers once the page settles, not on every frame of a height transition.
	// Never refresh in the middle of a scroll: refresh restores the scroll position, which would
	// cut a smooth anchor scroll short. Wait for the scroll to end instead.
	let timer = 0;
	let pending = false;
	const refresh = () => {
		clearTimeout(timer);
		timer = window.setTimeout(() => {
			if (ScrollTrigger.isScrolling()) {
				pending = true;
				return;
			}
			ScrollTrigger.refresh();
		}, 250);
	};
	const onScrollEnd = () => {
		if (!pending) return;
		pending = false;
		ScrollTrigger.refresh();
	};
	ScrollTrigger.addEventListener('scrollEnd', onScrollEnd);

	let lastHeight = document.body.scrollHeight;
	const resize = new ResizeObserver(() => {
		const height = document.body.scrollHeight;
		if (Math.abs(height - lastHeight) < 2) return;
		lastHeight = height;
		refresh();
	});
	resize.observe(document.body);
	document.fonts?.ready.then(refresh);

	release();

	return () => {
		resize.disconnect();
		clearTimeout(timer);
		ScrollTrigger.removeEventListener('scrollEnd', onScrollEnd);
		mm.revert();
		release();
	};
}
