/* Validació de noms i captcha (compartit pels formularis) */
window.MM_NOM_OK = v => /^[\p{L}][\p{L}\p{M}' ’·.\-]{1,79}$/u.test(v) && !/(https?:|www\.|@|\.(com|net|org|es|cat|info|ru|io|xyz)\b)/i.test(v);
window.MM_CAPTCHA = form => {
  const key = (window.FORMULARI || {}).turnstile;
  if (!key || !form) return { token: () => '', reset() {} };
  const box = document.createElement('div');
  box.className = 'cf-turnstile'; box.dataset.sitekey = key; box.dataset.language = document.documentElement.lang || 'ca';
  const btn = form.querySelector('button[type=submit]');
  (btn ? btn.closest('.f') || btn : form.lastChild).before(box);
  if (!document.getElementById('cf-ts')) { const sc = document.createElement('script'); sc.id = 'cf-ts'; sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; sc.async = true; sc.defer = true; document.head.appendChild(sc); }
  return { token: () => (form.querySelector('[name="cf-turnstile-response"]') || {}).value || '', reset: () => { try { window.turnstile && window.turnstile.reset(box); } catch (e) {} } };
};
{
const lg = document.documentElement.lang === 'es' ? 'es' : 'ca';
const es = lg === 'es';
const $ = id => document.getElementById(id);
const M = window.MUTUES || {};

/* Estat obert / tancat (hora de Mollerussa) */
/* Horari del centre (1 = dilluns … 6 = dissabte). CRC: horari autoritzat per Sanitat i Trànsit.
   Dissabte del CRC (9.30–12.30 h), de moment tancat: per obrir-lo afegeix 6:[9.5,12.5] a CRC. */
const CENTRE = {1:[8,20],2:[8,20],3:[8,20],4:[8,20],5:[8,20]};
const CRC = {2:[18.5,20.5],4:[18.5,20.5]};
const H = document.querySelector('[data-h="crc"]') ? CRC : CENTRE;
const D = {ca:['diumenge','dilluns','dimarts','dimecres','dijous','divendres','dissabte'],es:['domingo','lunes','martes','miércoles','jueves','viernes','sábado']};
const hh = h => (h % 1 ? Math.floor(h) + '.30' : h) + ' h';
const clock = () => {
  const st = $('st'); if (!st) return;
  let t; try { t = new Date(new Date().toLocaleString('en-US', {timeZone: 'Europe/Madrid'})); } catch (e) { t = new Date(); }
  const d = t.getDay(), m = t.getHours() + t.getMinutes() / 60, s = H[d];
  const open = s && m >= s[0] && m < s[1];
  let nx = '';
  if (open) nx = (es ? 'Hasta las ' : 'Fins a les ') + hh(s[1]);
  else for (let i = 0; i < 8; i++) {
    const dd = (d + i) % 7, x = H[dd];
    if (x && (i > 0 || m < x[0])) {
      const when = i === 0 ? (es ? 'hoy' : 'avui') : i === 1 ? (es ? 'mañana' : 'demà') : (es ? 'el ' : 'el ') + D[lg][dd];
      nx = (es ? 'Abre ' : 'Obrim ') + when + (es ? ' a las ' : ' a les ') + hh(x[0]);
      break;
    }
  }
  const dot = $('dot'); if (dot) dot.className = 'dot' + (open ? ' on' : '');
  st.textContent = open ? (es ? 'Abierto ahora' : 'Obert ara') : (es ? 'Cerrado ahora' : 'Tancat ara');
  if ($('nx')) $('nx').textContent = nx;
};
clock(); setInterval(clock, 60000);

/* Llista d'asseguradores a les pàgines de servei */
document.querySelectorAll('[data-mut]').forEach(el => {
  const ls = M[el.dataset.mut] || [];
  el.textContent = [es ? 'Privado' : 'Privat'].concat(ls).join(' · ');
});

/* Formulari de cita */
const fm = $('fm');
if (fm) {
  const sv = $('sv'), as = $('as'), ash = $('ash');
  const ins = () => {
    const k = sv.value, prev = as.value;
    if (!k) { as.disabled = true; as.innerHTML = '<option value="">' + (es ? 'Primero elige el servicio' : 'Primer tria el servei') + '</option>'; ash.textContent = ''; return; }
    const ls = M[k] || [];
    as.disabled = false;
    as.innerHTML = '<option value="">' + (es ? 'Elige una opción' : 'Tria una opció') + '</option><option value="priv">' + (es ? 'Privado (sin mutua)' : 'Privat (sense mútua)') + '</option>' + ls.map(x => '<option>' + x + '</option>').join('');
    as.value = [...as.options].some(o => o.value === prev) ? prev : '';
    ash.textContent = ls.length ? '' : (es ? 'Este servicio, por ahora, solo es privado.' : 'Aquest servei, de moment, només és privat.');
  };
  const WA = (window.FORMULARI || {}).whatsapp || [];
  const btn = fm.querySelector('button[type=submit]'), btxt = btn.textContent;
  const btwa = es ? 'Enviar la solicitud por WhatsApp' : 'Envia la sol·licitud per WhatsApp';
  const wach = () => {
    btn.textContent = WA.includes(sv.value) ? btwa : btxt;
    $('ok').hidden = true; $('env').hidden = true; $('er').hidden = true;
  };
  sv.addEventListener('change', wach);
  const espSel = $('esp'), espW = $('espw'); let PROF = [];
  const espOf = p => (es ? p.especialitat_es : p.especialitat_ca) || '';
  const espGen = () => sv.options[sv.selectedIndex].text + (es ? ' general' : ' general');
  const profs = () => PROF.filter(p => p.visible !== false && (p.serveis || []).includes(sv.value));
  const esps = () => { const ls = profs(), sp = [...new Set(ls.map(espOf).filter(Boolean))]; return ls.some(p => !espOf(p)) && sp.length ? [espGen(), ...sp] : (sp.length > 1 ? sp : []); };
  const espFill = () => {
    const ls = esps(), prev = espSel.value;
    espW.hidden = !ls.length;
    espSel.innerHTML = ls.map(x => '<option>' + x + '</option>').join('');
    if (ls.includes(prev)) espSel.value = prev;
  };
  fetch('/dades/quadre.json').then(r => r.json()).then(d => { PROF = d.professionals || []; espFill(); }).catch(() => {});
  sv.addEventListener('change', espFill);
  const svh = $('svh'), fr = $('fr'), frBase = fr.innerHTML;
  const frCrc = es ? ['Martes o jueves, de 18.30 a 20.30 h', 'Martes, de 18.30 a 20.30 h', 'Jueves, de 18.30 a 20.30 h'] : ['Dimarts o dijous, de 18.30 a 20.30 h', 'Dimarts, de 18.30 a 20.30 h', 'Dijous, de 18.30 a 20.30 h'];
  const crch = () => {
    const crc = sv.value === 'crc';
    if (svh) svh.textContent = crc ? svh.dataset.crc : '';
    if (crc && fr.dataset.crc !== '1') { fr.innerHTML = frCrc.map(x => '<option>' + x + '</option>').join(''); fr.dataset.crc = '1'; }
    if (!crc && fr.dataset.crc === '1') { fr.innerHTML = frBase; fr.dataset.crc = ''; }
  };
  const pre = new URLSearchParams(location.search).get('servei');
  if (pre && [...sv.options].some(o => o.value === pre)) sv.value = pre;
  sv.addEventListener('change', ins); sv.addEventListener('change', crch); ins(); crch(); wach();
  const val = id => { const e = $(id); if (id === 'sv' && !$('espw').hidden && e.value) return e.options[e.selectedIndex].text + ' · ' + $('esp').value; if (e.type === 'date' && e.value) return e.value.split('-').reverse().join('/'); return e.tagName === 'SELECT' ? (e.value ? e.options[e.selectedIndex].text : '') : e.value.trim(); };
  const F = window.FORMULARI || {};
  const cap = window.MM_CAPTCHA(fm);
  const show = (id, ok) => { $('ok').hidden = id !== 'ok'; $('env').hidden = id !== 'env'; $(id).scrollIntoView({block: 'nearest'}); };
  fm.addEventListener('submit', async e => {
    e.preventDefault();
    const req = ['sv','nm','cg','dn','tl','as'].filter(id => !$(id).value.trim());
    if (req.length || !$('ac').checked) {
      $('er').hidden = false;
      $('er').textContent = req.length ? (es ? 'Completa los campos marcados con *.' : 'Omple els camps marcats amb *.') : (es ? 'Para enviar la solicitud, acepta la política de privacidad.' : 'Per enviar la sol·licitud, accepta la política de privadesa.');
      $(req[0] || 'ac').focus(); $('ok').hidden = true; $('env').hidden = true; return;
    }
    const bad = ['nm','cg'].find(id => !window.MM_NOM_OK($(id).value.trim()));
    if (bad) { $('er').hidden = false; $('er').textContent = es ? 'Escribe el nombre y los apellidos solo con letras.' : 'Escriu el nom i els cognoms només amb lletres.'; $(bad).focus(); $('ok').hidden = true; $('env').hidden = true; return; }
    $('er').hidden = true;
    const ids = ['sv','nm','cg','dn','tl','em','as','fr','mt'];
    const lb = es ? ['Servicio','Nombre','Apellidos','Fecha de nacimiento','Teléfono','Email','Aseguradora','Preferencia','Motivo'] : ['Servei','Nom','Cognoms','Data de naixement','Telèfon','Email','Asseguradora','Preferència','Motiu'];
    const txt = ids.map((id, i) => lb[i] + ': ' + (val(id) || '—')).join('\n');
    $('sum').textContent = txt;
    const fallback = sent => {
      $('okt').textContent = sent === false ? (es ? 'No se ha podido enviar. Envíanos la solicitud por WhatsApp' : 'No s\'ha pogut enviar. Envia\'ns la sol·licitud per WhatsApp') : (es ? 'Solicitud preparada, todavía no enviada' : 'Sol·licitud preparada, encara no enviada');
      show('ok');
    };
    if (WA.includes(sv.value)) {
      const url = 'https://wa.me/34973711641?text=' + encodeURIComponent((es ? '¡Hola! Quisiera pedir cita.' : 'Hola! Voldria demanar cita.') + '\n\n' + txt);
      $('okt').textContent = es ? 'Pulsa «Enviar» en WhatsApp para que nos llegue la solicitud' : 'Prem «Enviar» a WhatsApp perquè ens arribi la sol·licitud';
      $('wal').href = url; show('ok');
      if (!window.open(url, '_blank')) location.href = url;
      return;
    }
    $('wal').href = 'https://wa.me/34973711641';
    if (!F.url) return fallback();
    const keys = ['servei','nom','cognoms','naixement','telefon','email','asseguradora','preferencia','motiu'];
    const body = new URLSearchParams();
    keys.forEach((k, i) => body.append(k, val(ids[i])));
    body.append('codi', sv.value);
    body.append('idioma', es ? 'es' : 'ca');
    body.append('web', $('wb').value);
    body.append('cf-turnstile-response', cap.token());
    btn.disabled = true; btn.textContent = es ? 'Enviando…' : 'Enviant…';
    try {
      const r = await fetch(F.url, {method: 'POST', body});
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'error');
      fm.querySelectorAll('input,textarea').forEach(x => { if (x.type === 'checkbox') x.checked = false; else x.value = ''; });
      show('env');
    } catch (err) { fallback(false); }
    finally { btn.disabled = false; btn.textContent = btxt; cap.reset(); }
  });
  $('cp').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('sum').textContent); $('cp').textContent = es ? 'Texto copiado' : 'Text copiat'; }
    catch (e) { $('cp').textContent = es ? 'Selecciona el texto para copiarlo' : 'Selecciona el text per copiar-lo'; }
  });
}
}

/* Mapa de Google amb consentiment (sense galetes fins que l'usuari ho accepta) */
{
const K = 'mm-mapa';
const es = document.documentElement.lang === 'es';
const get = () => { try { return localStorage.getItem(K) === '1'; } catch (e) { return false; } };
const set = v => { try { v ? localStorage.setItem(K, '1') : localStorage.removeItem(K); } catch (e) {} };
const load = box => {
  const f = document.createElement('iframe');
  f.src = box.dataset.map; f.title = box.dataset.title || 'Mapa';
  f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
  box.replaceChildren(f);
};
document.querySelectorAll('[data-map]').forEach(box => {
  if (get()) load(box);
  else box.querySelector('[data-mapok]')?.addEventListener('click', () => { set(true); load(box); });
});
const st = document.querySelector('[data-mapst]');
const upd = () => { if (st) st.textContent = get() ? (es ? 'Ahora: mapa aceptado.' : 'Ara: mapa acceptat.') : (es ? 'Ahora: mapa no aceptado.' : 'Ara: mapa no acceptat.'); };
document.querySelector('[data-mapno]')?.addEventListener('click', () => { set(false); upd(); });
upd();
}

/* Consentiment informat */
{
const f = document.getElementById('cfm');
if (f) {
  const g = id => document.getElementById(id), es = document.documentElement.lang === 'es';
  const tut = [...document.querySelectorAll('[data-tutor]')];
  const menor = () => (f.querySelector('input[name=cmenor]:checked') || {}).value || '';
  const sdch = () => { const on = menor() === 'si' && g('csd').checked; g('cdni').disabled = on; if (on) g('cdni').value = ''; };
  f.querySelectorAll('input[name=cmenor]').forEach(r => r.addEventListener('change', () => { tut.forEach(d => d.hidden = menor() !== 'si'); sdch(); }));
  g('csd').addEventListener('change', sdch);
  const dniOk = v => {
    v = v.toUpperCase().replace(/[\s.-]/g, '');
    const m = v.match(/^([XYZ]?)(\d{7,8})([A-Z])$/);
    if (!m) return v.length >= 5; // passaport o document estranger
    const n = Number(({X: '0', Y: '1', Z: '2'}[m[1]] || '') + m[2]);
    return 'TRWAGMYFPDXBNJZSQVHLCKE'[n % 23] === m[3];
  };
  const err = (msg, el) => { g('cer').hidden = false; g('cer').textContent = msg; if (el) el.focus(); };
  const btn = f.querySelector('button[type=submit]'), btxt = btn.textContent;
  const ccap = window.MM_CAPTCHA(f);
  const tablet = /[?&]tablet\b/.test(location.search); let timer;
  const clear = () => { f.querySelectorAll('input').forEach(x => { if (x.type === 'checkbox' || x.type === 'radio') x.checked = false; else x.value = ''; }); tut.forEach(d => d.hidden = true); sdch(); };
  const reset = () => { clearTimeout(timer); clear(); f.classList.remove('done'); g('cok').hidden = true; g('ccount').textContent = ''; document.querySelectorAll('#cok .cname,#cok .cwhen').forEach(x => x.textContent = ''); const d = g('text'); if (d) d.open = false; window.scrollTo({top: 0}); };
  g('cnew').addEventListener('click', reset);
  if (tablet) f.querySelectorAll('input').forEach(x => x.setAttribute('autocomplete', 'off'));
  document.querySelectorAll('a[href="#text"]').forEach(x => x.addEventListener('click', () => { const d = g('text'); if (d) d.open = true; }));
  f.addEventListener('submit', async e => {
    e.preventDefault(); g('cok').hidden = true;
    const sd = menor() === 'si' && g('csd').checked;
    const req = ['cnm', 'cdn', 'cem'].concat(sd ? [] : ['cdni']).concat(menor() === 'si' ? ['ctn', 'ctd'] : []).filter(id => !g(id).value.trim());
    if (req.length || !menor()) return err(es ? 'Completa los campos marcados con *.' : 'Omple els camps marcats amb *.', req.length ? g(req[0]) : null);
    if (!window.MM_NOM_OK(g('cnm').value.trim())) return err(es ? 'Escribe el nombre y los apellidos solo con letras.' : 'Escriu el nom i els cognoms només amb lletres.', g('cnm'));
    if (menor() === 'si' && !window.MM_NOM_OK(g('ctn').value.trim())) return err(es ? 'Escribe el nombre del padre, madre o tutor solo con letras.' : 'Escriu el nom del pare, mare o tutor només amb lletres.', g('ctn'));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(g('cem').value.trim())) return err(es ? 'Revisa el correo electrónico.' : 'Revisa el correu electrònic.', g('cem'));
    if (!sd && !dniOk(g('cdni').value)) return err(es ? 'Revisa el DNI o NIE del paciente.' : 'Revisa el DNI o NIE del pacient.', g('cdni'));
    if (menor() === 'si' && !dniOk(g('ctd').value)) return err(es ? 'Revisa el DNI o NIE del padre, madre o tutor.' : 'Revisa el DNI o NIE del pare, mare o tutor.', g('ctd'));
    if (!g('cac').checked || !g('cap').checked) return err(es ? 'Para enviarlo, acepta el consentimiento informado y la política de privacidad.' : 'Per enviar-lo, accepta el consentiment informat i la política de privadesa.', g('cac').checked ? g('cap') : g('cac'));
    g('cer').hidden = true;
    const F = window.FORMULARI || {};
    const body = new URLSearchParams({
      tipus: 'consentiment', idioma: es ? 'es' : 'ca', web: g('cwb').value,
      nom: g('cnm').value.trim(), naixement: g('cdn').value.split('-').reverse().join('/'),
      dni: sd ? '' : g('cdni').value.trim().toUpperCase(), sense_dni: sd ? 'si' : '', email: g('cem').value.trim(), menor: menor(),
      tutor: menor() === 'si' ? g('ctn').value.trim() : '', tutor_dni: menor() === 'si' ? g('ctd').value.trim().toUpperCase() : '',
      url: location.origin + location.pathname,
      'cf-turnstile-response': ccap.token()
    });
    btn.disabled = true; btn.textContent = es ? 'Enviando…' : 'Enviant…';
    try {
      const r = await fetch(F.url, {method: 'POST', body});
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'error');
      ccap.reset();
      const ara = new Date(), pad = n => String(n).padStart(2, '0');
      document.querySelector('#cok .cname').textContent = g('cnm').value.trim();
      document.querySelector('#cok .cwhen').textContent = pad(ara.getDate()) + '/' + pad(ara.getMonth() + 1) + '/' + ara.getFullYear() + ' · ' + pad(ara.getHours()) + ':' + pad(ara.getMinutes()) + ' h';
      clear();
      g('cok').hidden = false; f.classList.add('done'); window.scrollTo({top: f.getBoundingClientRect().top + scrollY - 140});
      if (tablet) { let s = 20; const tick = () => { g('ccount').textContent = (es ? 'Se vaciará en ' : 'Es buidarà d\'aquí a ') + s + ' s'; if (s-- <= 0) reset(); else timer = setTimeout(tick, 1000); }; tick(); }
    } catch (er) {
      ccap.reset();
      if (er.message === 'repetit') return err(es ? 'Ya hemos recibido este consentimiento hoy. Si necesitas cambiar algo, díselo a recepción.' : 'Ja hem rebut aquest consentiment avui. Si cal canviar alguna cosa, digues-ho a recepció.');
      if (er.message === 'captcha') return err(es ? 'Completa la verificación antes de enviar.' : 'Completa la verificació abans d\'enviar.');
      err(es ? 'No se ha podido enviar. Vuelve a intentarlo en unos minutos o llámanos al 973 71 16 41.' : 'No s\'ha pogut enviar. Torna-ho a provar d\'aquí a uns minuts o truca\'ns al 973 71 16 41.');
    } finally { btn.disabled = false; btn.textContent = btxt; }
  });
}
}

/* Comptador de visites (sense galetes ni dades personals). Les dades van al full de Google del centre.
   Per no comptar les teves pròpies visites, obre una vegada el web amb ?no-comptar en cada mòbil/ordinador
   (i amb ?comptar per tornar a comptar). */
(() => {
  try {
    const F = window.FORMULARI || {};
    const qs = new URLSearchParams(location.search);
    if (qs.has('no-comptar')) localStorage.setItem('mm-no-comptar', '1');
    if (qs.has('comptar')) localStorage.removeItem('mm-no-comptar');
    if (!F.url || !navigator.sendBeacon || navigator.webdriver || location.hostname !== 'medicsmollerussa.com') return;
    if (/bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp\//i.test(navigator.userAgent)) return;
    if (localStorage.getItem('mm-no-comptar') === '1') return;
    let h = '';
    try { h = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
    const ref = document.referrer;
    const interna = h === location.hostname || h === 'medicsmollerussa.jmmetges.github.io';
    const utm = (qs.get('utm_source') || qs.get('origen') || '').toLowerCase().slice(0, 40);
    const camp = (qs.get('utm_campaign') || '').slice(0, 60);
    const UTM = {whatsapp: 'WhatsApp', wa: 'WhatsApp', instagram: 'Instagram', ig: 'Instagram', facebook: 'Facebook', fb: 'Facebook',
      'google-maps': 'Google Maps (fitxa)', gbp: 'Google Maps (fitxa)', maps: 'Google Maps (fitxa)', qr: 'Codi QR', email: 'Correu electrònic', correu: 'Correu electrònic', newsletter: 'Correu electrònic'};
    let origen, detall = '';
    if (utm) { origen = UTM[utm] || utm; detall = camp ? 'Campanya: ' + camp : ''; }
    else if (interna) origen = 'Interna';
    else if (!h) origen = /^android-app:/.test(ref) ? 'App' : 'Directe (enllaç guardat, escrit o WhatsApp)';
    else if (/(^|\.)google\./.test(h) || /googlequicksearchbox/.test(ref)) origen = 'Google';
    else if (/instagram\.com$/.test(h)) origen = 'Instagram';
    else if (/(facebook\.com|fb\.com|fb\.me)$/.test(h)) origen = 'Facebook';
    else if (/whatsapp/.test(h)) origen = 'WhatsApp';
    else if (/(bing\.com|duckduckgo\.com|yahoo\.|ecosia\.org|qwant\.com|brave\.com)$/.test(h)) origen = 'Altres cercadors';
    else if (/jmmetges\.com$/.test(h)) origen = 'Web antiga (jmmetges.com)';
    else if (/(gmail|mail\.|outlook|live\.com)/.test(h + ref)) origen = 'Correu electrònic';
    else if (/(t\.co|twitter\.com|x\.com|linkedin\.com|tiktok\.com|youtube\.com)$/.test(h)) { origen = 'Altres xarxes socials'; detall = h; }
    else { origen = 'Altres webs'; detall = h; }
    const ua = navigator.userAgent;
    const disp = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'Tauleta' : /Mobi|Android|iPhone/i.test(ua) ? 'Mòbil' : 'Ordinador';
    const b = new URLSearchParams({tipus: 'visita', pagina: location.pathname.replace(/\/index\.html$/, '/'), idioma: document.documentElement.lang === 'es' ? 'es' : 'ca',
      origen, detall, dispositiu: disp, entrada: interna ? 'no' : 'si'});
    navigator.sendBeacon(F.url, b);
    if (utm || qs.has('utm_medium') || qs.has('utm_campaign')) {
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'origen', 'fbclid', 'gclid'].forEach(k => qs.delete(k));
      history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash);
    }
  } catch (e) {}
})();
