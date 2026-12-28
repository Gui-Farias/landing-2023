<script>
	import { t } from 'svelte-i18n';

	import Project from '$lib/components/project/Project.svelte';

	import pcOcta from '$lib/images/proj/pc-octa.webp';
	import mobileOcta from '$lib/images/proj/mobile-octa.webp';

	import pcMyhub from '$lib/images/proj/pc-myhub.webp';
	import mobileMyhub from '$lib/images/proj/mobile-myhub.webp';

	import pcCidade from '$lib/images/proj/pc-cidade.webp';
	import mobileCidade from '$lib/images/proj/mobile-cidade.webp';

	import pcDreamix from '$lib/images/proj/pc-dreamix.webp';
	import mobileDreamix from '$lib/images/proj/mobile-dreamix.webp';

	import pcRodaroda from '$lib/images/proj/pc-roda.webp';
	import mobileRodaroda from '$lib/images/proj/mobile-roda.webp';

	import pcJoga from '$lib/images/proj/pc-joga.webp';
	import mobileJoga from '$lib/images/proj/mobile-joga.webp';

	import pcBomb from '$lib/images/proj/pc-bomb.webp';
	import mobileBomb from '$lib/images/proj/mobile-bomb.webp';

	import pcPronomes from '$lib/images/proj/pc-pronomes.webp';
	import mobilePronomes from '$lib/images/proj/mobile-pronomes.webp';

	import pcQuemsoueu from '$lib/images/proj/pc-quemsoueu.webp';
	import mobileQuemsoueu from '$lib/images/proj/mobile-quemsoueu.webp';

	import './style.scss';

	const titleOcta = 'Octa Estúdio';
	const linkOcta = 'https://octaestudio.com/';

	const titleMyhub = 'MyHub';
	const linkMyhub = 'https://myhub.com/';

	const titleCidade = 'Cidade Dorme';
	const linkCidade = 'https://cidade.jogaejoga.com.br';

	const titleDreamix = 'Dreamix';
	const linkDreamix = 'https://dreamix.jogaejoga.com.br';

	const titleRodaroda = 'Roda da Galera';
	const linkRodaroda = 'https://rodaroda.jogaejoga.com.br';

	const titleJoga = 'Joga e Joga';
	const linkJoga = 'https://jogaejoga.com.br';

	const titleBomb = 'Bomb Arena';
	const linkBomb = 'https://bomb.jogaejoga.com.br';

	const titlePronomes = 'Pronomes';
	const linkPronomes = 'https://pronomes.jogaejoga.com.br';

	const titleQuemsoueu = 'Quem Sou Eu?';
	const linkQuemsoueu = 'https://quemsoueu.jogaejoga.com.br';
</script>

<section class="work reveal-on-scroll" id="work" aria-labelledby="work-heading" tabindex="-1">
	<h2 class="title title--h2 white" id="work-heading">{$t('work.title')}</h2>

	<Project
		title={titleOcta}
		text={$t('proj.octa.text')}
		btn={$t('btn.site', { values: { project: titleOcta } })}
		link={linkOcta}
		pc={{ src: pcOcta, width: 640, height: 545 }}
		mobile={{ src: mobileOcta, width: 364, height: 752 }}
		invert
	/>
	<Project
		title={titleMyhub}
		text={$t('proj.myhub.text')}
		link={linkMyhub}
		pc={{ src: pcMyhub, width: 600, height: 516 }}
		mobile={{ src: mobileMyhub, width: 364, height: 755 }}
	/>
	<Project
		title={titleJoga}
		text={$t('proj.joga.text')}
		btn={$t('btn.portal', { values: { project: titleJoga } })}
		link={linkJoga}
		pc={{ src: pcJoga, width: 1010, height: 851 }}
		mobile={{ src: mobileJoga, width: 364, height: 751 }}
		invert
	/>
	<Project
		title={titleCidade}
		text={$t('proj.cidade.text')}
		btn={$t('btn.play', { values: { project: titleCidade } })}
		link={linkCidade}
		pc={{ src: pcCidade, width: 1010, height: 851 }}
		mobile={{ src: mobileCidade, width: 364, height: 751 }}
	/>
	<Project
		title={titleDreamix}
		text={$t('proj.dreamix.text')}
		btn={$t('btn.play', { values: { project: titleDreamix } })}
		link={linkDreamix}
		pc={{ src: pcDreamix, width: 1010, height: 851 }}
		mobile={{ src: mobileDreamix, width: 364, height: 751 }}
		invert
	/>
	<Project
		title={titleRodaroda}
		text={$t('proj.rodaroda.text')}
		btn={$t('btn.play', { values: { project: titleRodaroda } })}
		link={linkRodaroda}
		pc={{ src: pcRodaroda, width: 1010, height: 851 }}
		mobile={{ src: mobileRodaroda, width: 364, height: 751 }}
	/>
	<Project
		title={titleBomb}
		text={$t('proj.bomb.text')}
		btn={$t('btn.play', { values: { project: titleBomb } })}
		link={linkBomb}
		pc={{ src: pcBomb, width: 1010, height: 851 }}
		mobile={{ src: mobileBomb, width: 364, height: 751 }}
		invert
	/>
	<Project
		title={titlePronomes}
		text={$t('proj.pronomes.text')}
		btn={$t('btn.play', { values: { project: titlePronomes } })}
		link={linkPronomes}
		pc={{ src: pcPronomes, width: 1010, height: 851 }}
		mobile={{ src: mobilePronomes, width: 364, height: 751 }}
	/>
	<Project
		title={titleQuemsoueu}
		text={$t('proj.quemsoueu.text')}
		btn={$t('btn.play', { values: { project: titleQuemsoueu } })}
		link={linkQuemsoueu}
		pc={{ src: pcQuemsoueu, width: 1010, height: 851 }}
		mobile={{ src: mobileQuemsoueu, width: 364, height: 751 }}
		invert
	/>
</section>
