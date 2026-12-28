<script lang="ts">
	import Header from '$lib/template/Header/Header.svelte';
	import Contact from '$lib/template/Contact/Contact.svelte';
	import Footer from '$lib/template/footer/Footer.svelte';
	import Wpp from '$lib/atoms/Wpp/Wpp.svelte';

	import './style.scss';

	import en from '$lib/language/en.json';
	import pt from '$lib/language/pt.json';
	import { addMessages, dictionary, init } from 'svelte-i18n';

	// The app ships complete dictionaries. Avoid merging repeated lists on reload.
	dictionary.set({});
	addMessages('en', en);
	addMessages('pt', pt);

	init({
		fallbackLocale: 'pt',
		initialLocale: 'pt'
	});

	import { onMount, tick } from 'svelte';
	import { initMotion } from '$lib/motion/motion';

	onMount(() => {
		let stop: (() => void) | undefined;
		let cancelled = false;

		// Wait one tick so components that render after mount (form, skills wheel) exist.
		tick().then(() => {
			if (!cancelled) stop = initMotion();
		});

		return () => {
			cancelled = true;
			stop?.();
		};
	});
</script>

<div class="scroll-progress" aria-hidden="true"></div>
<Header />

<main id="main-content" tabindex="-1">
	<div class="container">
		<slot />
	</div>
	<Contact />
</main>
<Footer />
<Wpp floating />
