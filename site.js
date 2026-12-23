(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mode clair ou sombre
  const racine = document.documentElement, bm = $('#mode');
  const nom = () => bm.setAttribute('aria-label', racine.dataset.mode === 'sombre' ? 'Passer en mode clair' : 'Passer en mode sombre');
  bm.onclick = () => { racine.dataset.mode = racine.dataset.mode === 'sombre' ? 'clair' : 'sombre'; nom(); try { localStorage.setItem('mode', racine.dataset.mode); } catch {} };
  nom();

  // Menu sur petit écran
  const bg = $('.burger'), menu = $('#menu');
  const ouvre = o => { menu.classList.toggle('ouvert', o); bg.setAttribute('aria-expanded', o); bg.textContent = o ? 'Fermer' : 'Menu'; };
  bg.onclick = () => ouvre(!menu.classList.contains('ouvert'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { ouvre(false); bg.focus(); } });

  // Menu des services
  const de = $('.deroule');
  if (de) { const bo = $('button', de), va = o => { de.classList.toggle('ouvert', o); bo.setAttribute('aria-expanded', o); }; let t;
    bo.onclick = () => va(!de.classList.contains('ouvert'));
    de.onpointerenter = e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => va(true), 120); } };
    de.onpointerleave = e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => va(false), 200); } };
    de.addEventListener('focusout', e => { if (e.relatedTarget && !de.contains(e.relatedTarget)) va(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && de.classList.contains('ouvert')) { va(false); bo.focus(); } });
    document.addEventListener('click', e => { if (!de.contains(e.target)) va(false); });
  }

  // Accueil : le parcours d'un client avance avec le défilement
  const re = $('.recit');
  if (re) {
    const ch = $$('.chap', re), av = $$('.avance button', re), n = ch.length, grand = matchMedia('(min-width:1081px) and (min-height:620px) and (prefers-reduced-motion:no-preference)');
    let ici = 0, prevu = false; const course = () => re.offsetHeight - $('.fixe', re).offsetHeight;
    const place = () => { prevu = false; if (!grand.matches) return;
      const p = Math.min(1, Math.max(0, (72 - re.getBoundingClientRect().top) / course())) * n, i = Math.min(n - 1, Math.floor(p));
      av.forEach((b, k) => b.style.setProperty('--p', Math.min(1, Math.max(0, p - k))));
      if (i !== ici) { ch[ici].classList.remove('actif'); av[ici].removeAttribute('aria-current'); ici = i; ch[i].classList.add('actif'); av[i].setAttribute('aria-current', 'step'); } };
    const regle = () => { racine.classList.toggle('anime', grand.matches); place(); };
    av.forEach((b, k) => b.onclick = () => scrollTo({ top: re.offsetTop - 72 + course() * (k + .5) / n, behavior: 'smooth' }));
    addEventListener('scroll', () => { if (!prevu) { prevu = true; requestAnimationFrame(place); } }, { passive: true }); addEventListener('resize', place); grand.onchange = regle; regle();
  }

  // Logos : défilement continu, avec un bouton d'arrêt
  const pi = $('.piste');
  if (pi && !calme) { const l = $('.logos', pi), s = pi.closest('section'), ar = $('#arret');
    [...l.children].forEach(x => { const y = x.cloneNode(true); y.setAttribute('aria-hidden', 'true'); $$('img', y).forEach(i => i.alt = ''); l.append(y); });
    s.classList.add('defile'); ar.hidden = false; ar.onclick = () => { ar.textContent = s.classList.toggle('stop') ? 'Relancer le défilement' : 'Arrêter le défilement'; };
  }

  // Services : le sujet lu est signalé dans le sommaire
  const gr = $$('.groupe');
  if (gr.length) { const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) $$('.sommaire a').forEach(a => a.classList.toggle('ici', a.hash === '#' + e.target.id)); }), { rootMargin: '-30% 0px -60% 0px' }); gr.forEach(g => o.observe(g)); $('.sommaire a').classList.add('ici'); }

  // Apparition douce des blocs situés sous l'écran
  if (!calme) { const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('la'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.sec .tete,.sec .deux>*,.packs,.etapes,.inclus,.arts,.exemple,.moi-bande>*,.fin>*,.choix>*').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('apparait'); o.observe(e); } }); }

  // Contact : prépare le message, le visiteur l'envoie lui-même
  const fo = $('#projet');
  if (fo) {
    const q = new URLSearchParams(location.search), voulu = q.get('offre') || q.get('besoin'), be = $('#besoin');
    if (voulu && [...be.options].some(o => o.value === voulu)) be.value = voulu;
    const juge = i => { const ok = i.value.trim(); i.setAttribute('aria-invalid', !ok); $('#e-' + i.id).textContent = ok ? '' : i.id === 'nom' ? 'Indiquez votre nom.' : 'Décrivez votre projet en une phrase ou deux.'; return ok; };
    const ob = $$('[required]', fo); ob.forEach(i => i.oninput = () => i.getAttribute('aria-invalid') === 'true' && juge(i));
    fo.onsubmit = e => {
      e.preventDefault(); const ko = ob.filter(i => !juge(i)); if (ko.length) return ko[0].focus();
      const texte = $$('input,select,textarea', fo).filter(i => i.value.trim()).map(i => `${i.name} : ${i.tagName === 'SELECT' ? i.selectedOptions[0].textContent : i.value.trim()}`).join('\n');
      const t = encodeURIComponent('Bonjour Anas,\n\n' + texte), mail = e.submitter && e.submitter.value === 'mail';
      if (mail) location.href = `mailto:${fo.dataset.mail}?subject=Projet&body=${t}`; else window.open(`https://wa.me/${fo.dataset.tel}?text=${t}`, '_blank', 'noopener');
      $('#etat').textContent = mail ? 'Votre messagerie s’ouvre avec le message prêt à envoyer.' : 'WhatsApp s’ouvre avec le message prêt à envoyer.';
    };
  }

  // Accueil : choix du type de site
  const scene = $('#scene');
  if (scene) $$('.types button').forEach(b => b.onclick = () => {
    $$('.types button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const d = b.dataset, i = $('img', scene);
    i.src = `media/${d.img}.webp`; i.alt = `Page d’accueil de ${d.nom}`;
    $('strong', scene).textContent = d.nom; $('.legende span', scene).textContent = d.txt; $('.btn', scene).href = d.vers; $('.btn', scene).textContent = d.lien;
    scene.classList.remove('change'); void scene.offsetWidth; scene.classList.add('change');
  });

  // Page projets : filtres, avec une adresse par type
  const fs = $$('.filtres button');
  if (fs.length) {
    const filtre = t => { fs.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); let n = 0; $$('.projet').forEach(p => { p.hidden = t !== 'tous' && !p.dataset.types.split(' ').includes(t); n += !p.hidden; }); const c = $('#compte'); c.textContent = `${n} ${c.dataset.mot}${n > 1 ? 's' : ''}`; };
    fs.forEach(b => b.onclick = () => { filtre(b.dataset.t); history.replaceState(null, '', b.dataset.t === 'tous' ? location.pathname : '?type=' + b.dataset.t); });
    const v = new URLSearchParams(location.search).get('type'); filtre(fs.some(b => b.dataset.t === v) ? v : 'tous');
  }

  // Visionneuse : démo, page entière ou affiche
  const vue = $('#vue');
  if (vue) {
    const plan = $('.plan', vue), bo = $('.ordi', vue), bt = $('.mob', vue); let c;
    const montre = tel => {
      vue.classList.toggle('tel', tel); const seul = !!(c.photo || c.video); vue.classList.toggle('photo', seul);
      bo.hidden = bt.hidden = seul; bo.setAttribute('aria-pressed', !tel); bt.setAttribute('aria-pressed', tel);
      if (c.video) { const f = document.createElement('video'); f.src = c.video; f.controls = f.autoplay = true; plan.replaceChildren(f); }
      else if (c.demo) { if (!$('iframe', plan)) { const f = document.createElement('iframe'); f.src = c.demo; f.title = 'Démo : ' + c.nom; plan.replaceChildren(f); } }
      else { const i = new Image(); i.src = `media/${c.photo || (tel ? c.tel : c.page)}.webp`; i.alt = c.nom; plan.replaceChildren(i); plan.scrollTop = 0; }
    };
    $$('[data-voir]').forEach(b => b.onclick = () => { c = b.dataset; plan.replaceChildren(); $('strong', vue).textContent = c.nom; montre(!c.photo && !c.video && innerWidth < 760); vue.showModal(); document.body.style.overflow = 'hidden'; });
    bo.onclick = () => montre(false); bt.onclick = () => montre(true);
    $('.x', vue).onclick = () => vue.close(); vue.onclick = e => { if (e.target === vue) vue.close(); };
    vue.onclose = () => { plan.replaceChildren(); document.body.style.overflow = ''; };
  }

  // Calculateur
  if ($('.calc')) {
    const cad = n => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);
    const calcule = () => { const rev = +$('#rev').value, mdf = +$('#mdf').value, taux = +$('#taux').value, r = taux / 1200, pret = rev / 12 * .39 * (1 - (1 + r) ** -300) / r;
      $('#rev-o').textContent = cad(rev); $('#mdf-o').textContent = cad(mdf); $('#taux-o').textContent = taux.toLocaleString('fr-CA', { minimumFractionDigits: 1 }) + ' %'; $('#res').textContent = cad(Math.round((pret + mdf) / 1000) * 1000); };
    $$('.calc input').forEach(i => i.oninput = calcule); $('.calc').onsubmit = e => e.preventDefault(); calcule();
  }
})();
