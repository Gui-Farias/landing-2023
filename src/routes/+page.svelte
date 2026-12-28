<script>
	import { browser } from '$app/environment';
	import { locale, t } from 'svelte-i18n';
	import portrait from '$lib/images/Guilherme-Farias.webp';
	import About from '$lib/template/About/About.svelte';
	import Hero from '$lib/template/Hero/Hero.svelte';
	import Servics from '$lib/template/Servics/Servics.svelte';
	import Skills from '$lib/template/Skills/Skills.svelte';
	import Work from '$lib/template/work/Work.svelte';

	const url = 'https://guifarias.com.br/';
	const logo = url + 'android-chrome-512x512.png?v=gf';
	const image = new URL(portrait, url).href;
	const profile = {
		'@context': 'https://schema.org',
		'@type': 'ProfilePage',
		url,
		mainEntity: {
			'@type': 'Person',
			'@id': url + '#about',
			name: 'Guilherme Farias',
			alternateName: 'Gui Farias',
			jobTitle: 'Desenvolvedor Web',
			url,
			image,
			sameAs: [
				'https://github.com/Gui-Farias',
				'https://www.linkedin.com/in/guilherme-farias/',
				'https://codepen.io/gui-farias'
			]
		}
	};

	$: english = $locale === 'en';
	$: if (browser) document.documentElement.lang = english ? 'en' : 'pt-BR';
</script>

<svelte:head>
	<title>{$t('seo.title')}</title>
	<meta name="description" content={$t('seo.description')} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Gui Farias" />
	<meta property="og:url" content={url} />
	<meta property="og:locale" content={english ? 'en_US' : 'pt_BR'} />
	<meta property="og:title" content={$t('seo.title')} />
	<meta property="og:description" content={$t('seo.description')} />
	<meta property="og:image" content={logo} />
	<meta property="og:image:width" content="512" />
	<meta property="og:image:height" content="512" />
	<meta property="og:image:alt" content="GF — Guilherme Farias" />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:image" content={logo} />
	<meta name="twitter:image:alt" content="GF — Guilherme Farias" />
	{@html `<script type="application/ld+json">${JSON.stringify(profile)}</script>`}
</svelte:head>

<Hero />
<About />
<Skills />
<Servics />
<Work />
