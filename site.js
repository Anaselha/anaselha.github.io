(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deux versions : Jour et Nuit. Le choix est gardé d'une page à l'autre
  const racine = document.documentElement, mo = $$('.modes button');
  const montreMode = m => { racine.dataset.mode = m; mo.forEach(b => b.setAttribute('aria-pressed', b.dataset.choix === m)); };
  montreMode(racine.dataset.mode);
  mo.forEach(b => b.onclick = () => { const m = b.dataset.choix; if (m === racine.dataset.mode) return; try { localStorage.setItem('mode', m); } catch {}
    if (calme || !document.startViewTransition) return montreMode(m);
    const r = b.getBoundingClientRect(); racine.style.setProperty('--cx', r.x + r.width / 2 + 'px'); racine.style.setProperty('--cy', r.y + r.height / 2 + 'px');
    racine.classList.add('bascule'); document.startViewTransition(() => montreMode(m)).finished.finally(() => racine.classList.remove('bascule')); });
  addEventListener('load', () => setTimeout(() => $$('.film img,.fondap').forEach(i => i.loading = 'eager'), 1500));

  // Accueil : le bandeau prend un fond après l'ouverture
  const bar = $('.bar');
  if (racine.classList.contains('accueil')) { const def = () => bar.classList.toggle('plein', scrollY > 40); addEventListener('scroll', def, { passive: true }); def(); }

  // Accueil : les métiers, en liste avec un panneau, en accordéon sur téléphone
  const ex = $$('.noms button');
  if (ex.length) { const pa = $$('.pans article'), etroit = matchMedia('(max-width:900px)'), place = () => pa.forEach((a, i) => etroit.matches ? ex[i].after(a) : $('.pans').append(a)); place(); etroit.onchange = place;
    ex.forEach((b, i) => b.onclick = () => { const f = etroit.matches && pa[i].classList.contains('on'); ex.forEach((q, j) => { const o = i === j && !f; q.setAttribute('aria-expanded', o); pa[j].classList.toggle('on', o); }); if (etroit.matches && !f) b.scrollIntoView({ block: 'start', behavior: calme ? 'auto' : 'smooth' }); }); }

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

  // Apparition douce des blocs situés sous l'écran
  if (!calme) { const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('la'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.sec .tete,.sec .deux>*,.packs>*,.etapes>*,.inclus>*,.arts>*,.exemple>*,.fin>*,.projets>*,.servs>*,.s>h2,.ti>*,.affs>*,.duo>*,.exp,.tx>*,.vids>div>*,.idx li,.prix li').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.style.setProperty('--d', Math.min([...e.parentNode.children].indexOf(e), 4) * .07 + 's'); e.classList.add('apparait'); o.observe(e); } }); }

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
