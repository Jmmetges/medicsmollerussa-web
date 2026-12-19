/**
 * FORMULARI DE CITA · Mèdics Mollerussa
 *
 * Rep les sol·licituds del formulari "Demana cita" de medicsmollerussa.com
 * i les envia per correu a DESTI.
 *
 * Instal·lació (amb el compte medicsmollerussa@gmail.com):
 *  1. script.google.com > Projecte nou. Esborra el que hi hagi i enganxa aquest codi. Desa.
 *  2. Tria la funció "prova" i prem Executa. Accepta els permisos.
 *     Ha d'arribar un correu de prova a DESTI.
 *  3. Implementa > Implementació nova > Tipus: Aplicació web.
 *     Executa com a: Jo · Qui hi té accés: Qualsevol. Implementa.
 *  4. Copia l'URL de l'aplicació web (acaba en /exec) i posa-la a assets/formulari.js (FORMULARI.url).
 *
 * Si canvies aquest codi: Implementa > Gestiona les implementacions > edita (llapis) > Versió: Versió nova > Implementa.
 * Així l'URL no canvia.
 */

const DESTI = 'medicsmollerussa@gmail.com'; // rep una còpia de totes les sol·licituds

// Qui gestiona les cites de cada servei del formulari (codi del servei: adreça).
// Els serveis que no hi són (o si falla el codi) només arriben a DESTI.
const RESPONSABLES = {
  fis: 'mortiga@jmmetges.com',                                // Fisioteràpia
  psi: 'psicologia@jmmetges.com',                             // Psicologia
  nut: 'Rosa <info@rosabe.com>',                              // Nutrició
  est: 'Javier García Astorga <dr.garcia.astorga@gmail.com>', // Medicina estètica
  esp: 'jmmetges@jmmetges.com',                               // Revisions esportives
  rml: 'jmmetges@jmmetges.com',                               // Reconeixements mèdics laborals
  tel: 'jmmetges@jmmetges.com'                                // Telemedicina
};
const MAX_PER_HORA = 30; // fre contra correu brossa

const CAMPS = [
  ['Servei', 'servei'], ['Nom', 'nom'], ['Cognoms', 'cognoms'],
  ['Data de naixement', 'naixement'], ['Telèfon', 'telefon'], ['Email', 'email'],
  ['Asseguradora', 'asseguradora'], ['Professional', 'professional'],
  ['Preferència', 'preferencia'], ['Motiu', 'motiu'], ['Idioma', 'idioma']
];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.web) return resposta({ ok: true }); // camp parany: només l'omplen els robots

  const net = k => String(p[k] || '').trim().slice(0, 1500);
  const falten = ['servei', 'nom', 'cognoms', 'naixement', 'telefon', 'asseguradora'].filter(k => !net(k));
  if (falten.length) return resposta({ ok: false, error: 'falten camps' });

  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('enviaments') || 0);
  if (n >= MAX_PER_HORA) return resposta({ ok: false, error: 'límit' });
  cache.put('enviaments', String(n + 1), 3600);

  const text = CAMPS.map(([etiqueta, k]) => etiqueta + ': ' + (net(k) || '—')).join('\n')
    + '\n\nRebut des de medicsmollerussa.com el '
    + Utilities.formatDate(new Date(), 'Europe/Madrid', 'dd/MM/yyyy HH:mm') + ' h.';
  const assumpte = 'Sol·licitud de cita web – ' + net('servei').slice(0, 60)
    + ' – ' + net('nom').slice(0, 40) + ' ' + net('cognoms').slice(0, 60);

  const opcions = { name: 'Web Mèdics Mollerussa' };
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(net('email'))) opcions.replyTo = net('email');

  const responsable = RESPONSABLES[net('codi')];
  if (responsable) {
    opcions.cc = DESTI;
    MailApp.sendEmail(responsable, assumpte, text, opcions);
  } else {
    MailApp.sendEmail(DESTI, assumpte, text, opcions);
  }
  return resposta({ ok: true });
}

function doGet() {
  return resposta({ ok: true, info: 'Formulari de cita de Mèdics Mollerussa' });
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Executa-la un cop per donar permisos i comprovar que arriba el correu. */
function prova() {
  const r = doPost({ parameter: {
    servei: 'Medicina de família', nom: 'Prova', cognoms: 'Formulari web',
    naixement: '2000-01-01', telefon: '600000000', asseguradora: 'Privat',
    motiu: 'Correu de prova de la instal·lació', idioma: 'ca'
  } });
  Logger.log(r.getContent());
}
