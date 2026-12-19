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
  const svh = $('svh'); const crch = () => { if (svh) svh.textContent = sv.value === 'crc' ? svh.dataset.crc : ''; };
  const pre = new URLSearchParams(location.search).get('servei');
  if (pre && [...sv.options].some(o => o.value === pre)) sv.value = pre;
  sv.addEventListener('change', ins); sv.addEventListener('change', crch); ins(); crch();
  const val = id => { const e = $(id); return e.tagName === 'SELECT' ? (e.value ? e.options[e.selectedIndex].text : '') : e.value.trim(); };
  const btn = fm.querySelector('button[type=submit]'), btxt = btn.textContent;
  const F = window.FORMULARI || {};
  const show = (id, ok) => { $('ok').hidden = id !== 'ok'; $('env').hidden = id !== 'env'; $(id).scrollIntoView({block: 'nearest'}); };
  fm.addEventListener('submit', async e => {
    e.preventDefault();
    const req = ['sv','nm','cg','dn','tl','as'].filter(id => !$(id).value.trim());
    if (req.length || !$('ac').checked) {
      $('er').hidden = false;
      $('er').textContent = req.length ? (es ? 'Completa los campos marcados con *.' : 'Omple els camps marcats amb *.') : (es ? 'Para enviar la solicitud, acepta la política de privacidad.' : 'Per enviar la sol·licitud, accepta la política de privadesa.');
      $(req[0] || 'ac').focus(); $('ok').hidden = true; $('env').hidden = true; return;
    }
    $('er').hidden = true;
    const ids = ['sv','nm','cg','dn','tl','em','as','pr','fr','mt'];
    const lb = es ? ['Servicio','Nombre','Apellidos','Fecha de nacimiento','Teléfono','Email','Aseguradora','Profesional','Preferencia','Motivo'] : ['Servei','Nom','Cognoms','Data de naixement','Telèfon','Email','Asseguradora','Professional','Preferència','Motiu'];
    const txt = ids.map((id, i) => lb[i] + ': ' + (val(id) || '—')).join('\n');
    $('sum').textContent = txt;
    const fallback = sent => {
      $('okt').textContent = sent === false ? (es ? 'No se ha podido enviar. Envíanos la solicitud por WhatsApp' : 'No s\'ha pogut enviar. Envia\'ns la sol·licitud per WhatsApp') : (es ? 'Solicitud preparada, todavía no enviada' : 'Sol·licitud preparada, encara no enviada');
      show('ok');
    };
    if (!F.url) return fallback();
    const keys = ['servei','nom','cognoms','naixement','telefon','email','asseguradora','professional','preferencia','motiu'];
    const body = new URLSearchParams();
    keys.forEach((k, i) => body.append(k, val(ids[i])));
    body.append('idioma', es ? 'es' : 'ca');
    body.append('web', $('wb').value);
    btn.disabled = true; btn.textContent = es ? 'Enviando…' : 'Enviant…';
    try {
      const r = await fetch(F.url, {method: 'POST', body});
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'error');
      fm.querySelectorAll('input,textarea').forEach(x => { if (x.type === 'checkbox') x.checked = false; else x.value = ''; });
      show('env');
    } catch (err) { fallback(false); }
    finally { btn.disabled = false; btn.textContent = btxt; }
  });
  $('cp').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('sum').textContent); $('cp').textContent = es ? 'Texto copiado' : 'Text copiat'; }
    catch (e) { $('cp').textContent = es ? 'Selecciona el texto para copiarlo' : 'Selecciona el text per copiar-lo'; }
  });
}
}

/* Agenda en línia d'Infomed, integrada a la pàgina */
{
const A = window.AGENDA || {}, g = id => document.getElementById(id);
const es = document.documentElement.lang === 'es';
const panel = g('ao'), box = g('aobox');
if (panel && A.apikey) {
  const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  let started = false;
  const fail = () => { box.innerHTML = '<p class="muted">' + (es ? 'Ahora mismo la agenda online no carga. Usa el formulario de solicitud de aquí abajo o llámanos al 973 71 16 41.' : 'Ara mateix l\'agenda en línia no carrega. Fes servir el formulari de sol·licitud d\'aquí sota o truca\'ns al 973 71 16 41.') + '</p>'; started = false; };
  const open = e => {
    if (e) e.preventDefault();
    panel.hidden = false; panel.scrollIntoView({behavior: 'smooth', block: 'start'});
    if (started) return; started = true;
    const t = setTimeout(fail, 15000);
    (window.jQuery ? Promise.resolve() : load('https://secure.infomed.es/ClienteHTML/js/jquery-1.6.1.min.js'))
      .then(() => window.ClienteAgendaOnline ? null : load('https://secure.infomed.es/ClienteHTML/js/infomed.agendaonline-1.0.1.js'))
      .then(() => { clearTimeout(t); window.ClienteAgendaOnline(A.apikey, '#aobox', {clearTargetContent: true}); })
      .catch(() => { clearTimeout(t); fail(); });
  };
  g('aoopen').addEventListener('click', open);
  g('aohintbtn').addEventListener('click', open);
  g('aoclose').addEventListener('click', () => { panel.hidden = true; g('aoopen').focus(); });
  const sv = g('sv'), hint = g('aohint');
  if (sv && hint) { const upd = () => { hint.hidden = !(A.serveis || []).includes(sv.value); }; sv.addEventListener('change', upd); upd(); }
  if (/[?&]agenda=1/.test(location.search)) open();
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
