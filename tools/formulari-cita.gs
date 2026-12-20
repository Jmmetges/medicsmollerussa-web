/**
 * FORMULARI DE CITA · Mèdics Mollerussa
 *
 * Rep les sol·licituds del formulari "Demana cita" i els consentiments informats
 * de medicsmollerussa.com i els envia per correu.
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
  if (p.tipus === 'visita') return visita(p); // comptador de visites (no envia correus)
  // Límit diari de correus de Gmail: si no en queden prou, el formulari ofereix WhatsApp o telèfon
  if (MailApp.getRemainingDailyQuota() < (p.tipus === 'consentiment' ? 3 : 2)) return resposta({ ok: false, error: 'quota' });
  try {
    if (p.tipus === 'consentiment') return consentiment(p);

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
  } catch (err) {
    return resposta({ ok: false, error: String(err).slice(0, 200) });
  }
}

// ---------- CONSENTIMENT INFORMAT (formulari /consentiment-general/) ----------
// Mateix format que els correus de jmmetges.com: la tasca d'arxivat a INFOMED busca l'assumpte «… acepta consentimiento informado»,
// agafa el nom del pacient després de «Dn./a» i l'idioma del peu («Data:» = ca, «Fecha:» = es). No canviïs aquest format.
const CONSENT_CENTRE = 'recepcio@jmmetges.com,jmmetges@jmmetges.com';
const CONSENT_REPLY = 'jmmetges@jmmetges.com';
// Enllaç per deixar una ressenya a Google (canvia'l per l'enllaç «Demana ressenyes» del Perfil d'empresa de Google)
const RESSENYA_URL = 'https://www.google.com/maps?cid=18387144494218444426';
const CONSENT_TEXT = {
  "ca": "CONSENTIMENT INFORMAT\n\nReglament (UE) 2016/679 general de protecció de dades i Llei orgànica 3/2018 de protecció de dades personals i garantia dels drets digitals\n\nResponsable del tractament\nLes dades personals que ens facilites s'incorporen al tractament anomenat PACIENTS, el responsable del qual és JM METGES, SL (Mèdics Mollerussa), amb CIF B26882555 i domicili al C/ Muralla, 2, 1a planta, 25230 Mollerussa (Lleida). Pots contactar amb el responsable al telèfon 973 71 16 41 o al correu electrònic jmmetges@jmmetges.com.\n\nDelegat de Protecció de Dades\nAUDINNOVA, SL, amb NIF B25644543 i domicili a Cristòfol de Boleda, 16, 25006 Lleida. Telèfon de contacte: 973 12 27 95. Correu electrònic: dpo@2-care.es.\n\nFinalitat del tractament\nLa prestació de serveis mèdics i de cura de la salut, inclosos el seguiment i les revisions mèdiques. Les dades que ens facilitis durant la consulta es tractaran per prestar-te els serveis sol·licitats i gestionar adequadament la teva atenció sanitària. També farem servir les teves dades de contacte per comunicar-nos amb tu per qualsevol mitjà disponible (trucada, SMS, WhatsApp o correu electrònic) per recordar-te i confirmar-te les visites.\n\nTermini de conservació\nLa documentació clínica es conserva en condicions que en garanteixen el manteniment correcte i la seguretat durant el temps adequat per a la teva assistència i, com a mínim, quinze anys des de la data de l'alta de cada procés assistencial, d'acord amb la Llei 21/2000 de Catalunya i la Llei 41/2002, bàsica reguladora de l'autonomia del pacient.\n\nDecisions automatitzades i elaboració de perfils\nNo es prenen decisions automatitzades ni s'elaboren perfils.\n\nBase jurídica del tractament\nEl consentiment exprés de la persona interessada i les obligacions legals del centre en matèria d'assistència sanitària i documentació clínica.\n\nOrigen de les dades i destinataris\nLes dades provenen de la mateixa persona interessada o del seu representant legal. Es podran comunicar als laboratoris col·laboradors per fer-hi anàlisis, a la teva mútua o asseguradora per a la gestió i facturació dels serveis, a la DGT o a altres administracions en el cas dels certificats del centre de reconeixement de conductors, i en els altres casos previstos per la llei.\n\nTransferències internacionals\nNo es fan transferències internacionals de dades, llevat de les que es puguin derivar de l'ús de proveïdors tecnològics (serveis de correu electrònic o de missatgeria), que es fan amb les garanties previstes al Reglament general de protecció de dades.\n\nDrets de les persones interessades\nQualsevol persona té dret a saber si tractem dades personals que li concerneixen. Pots accedir a les teves dades, demanar que es rectifiquin les inexactes o que se suprimeixin quan, entre altres motius, ja no siguin necessàries per a les finalitats per a les quals es van recollir. En determinades circumstàncies pots demanar la limitació del tractament, i en aquest cas només les conservarem per a l'exercici o la defensa de reclamacions. Per motius relacionats amb la teva situació particular, pots oposar-te al tractament, i deixarem de tractar les dades llevat de motius legítims imperiosos o per a l'exercici o la defensa de possibles reclamacions. Pots exercir els teus drets escrivint a jmmetges@jmmetges.com, amb l'assumpte «Drets Llei Protecció de Dades» i una còpia del DNI o NIE, i tens dret a presentar una reclamació davant l'Agència Espanyola de Protecció de Dades (www.aepd.es).",
  "es": "CONSENTIMIENTO INFORMADO\n\nReglamento (UE) 2016/679 general de protección de datos y Ley Orgánica 3/2018 de protección de datos personales y garantía de los derechos digitales\n\nResponsable del tratamiento\nLos datos personales que nos proporciona se incorporan al tratamiento denominado PACIENTES, cuyo responsable es JM METGES, SL (Mèdics Mollerussa), con CIF B26882555 y domicilio en C/ Muralla, 2, 1.ª planta, 25230 Mollerussa (Lleida). Puede contactar con el responsable en el teléfono 973 71 16 41 o en el correo electrónico jmmetges@jmmetges.com.\n\nDelegado de Protección de Datos\nAUDINNOVA, SL, con NIF B25644543 y domicilio en Cristòfol de Boleda, 16, 25006 Lleida. Teléfono de contacto: 973 12 27 95. Correo electrónico: dpo@2-care.es.\n\nFinalidad del tratamiento\nLa prestación de servicios médicos y de cuidado de la salud, incluidos el seguimiento y las revisiones médicas. Los datos que nos facilite durante la consulta se tratarán para prestarle los servicios solicitados y gestionar adecuadamente su atención sanitaria. También usaremos sus datos de contacto para comunicarnos con usted por cualquier medio disponible (llamada, SMS, WhatsApp o correo electrónico) para recordarle y confirmarle sus visitas.\n\nPlazo de conservación\nLa documentación clínica se conserva en condiciones que garantizan su correcto mantenimiento y seguridad durante el tiempo adecuado para su asistencia y, como mínimo, quince años desde la fecha del alta de cada proceso asistencial, de acuerdo con la Ley 21/2000 de Cataluña y la Ley 41/2002, básica reguladora de la autonomía del paciente.\n\nDecisiones automatizadas y elaboración de perfiles\nNo se toman decisiones automatizadas ni se elaboran perfiles.\n\nBase jurídica del tratamiento\nEl consentimiento expreso del interesado y las obligaciones legales del centro en materia de asistencia sanitaria y documentación clínica.\n\nOrigen de los datos y destinatarios\nLos datos provienen del propio interesado o de su representante legal. Podrán comunicarse a los laboratorios colaboradores para la realización de análisis, a su mutua o aseguradora para la gestión y facturación de los servicios, a la DGT u otras administraciones en el caso de los certificados del centro de reconocimiento de conductores, y en los demás casos previstos por la ley.\n\nTransferencias internacionales\nNo se realizan transferencias internacionales de datos, salvo las que puedan derivarse del uso de proveedores tecnológicos (servicios de correo electrónico o de mensajería), que se realizan con las garantías previstas en el Reglamento general de protección de datos.\n\nDerechos de los interesados\nCualquier persona tiene derecho a saber si tratamos datos personales que le conciernen. Puede acceder a sus datos, pedir que se rectifiquen los inexactos o que se supriman cuando, entre otros motivos, ya no sean necesarios para los fines para los que se recogieron. En determinadas circunstancias puede pedir la limitación del tratamiento, en cuyo caso solo los conservaremos para el ejercicio o la defensa de reclamaciones. Por motivos relacionados con su situación particular, puede oponerse al tratamiento, y dejaremos de tratar los datos salvo por motivos legítimos imperiosos o para el ejercicio o la defensa de posibles reclamaciones. Puede ejercer sus derechos escribiendo a jmmetges@jmmetges.com, con el asunto «Derechos Ley Protección de Datos» y una copia de su DNI o NIE, y tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es)."
};

function consentiment(p) {
  const net = k => String(p[k] || '').trim().slice(0, 200);
  const email = net('email');
  const menor = net('menor') === 'si';
  const senseDni = menor && net('sense_dni') === 'si';
  const dni = net('dni') || (senseDni ? 'sin DNI / NIE' : '');
  if (!net('nom') || !dni || !net('naixement') || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return resposta({ ok: false, error: 'falten camps' });
  if (menor && (!net('tutor') || !net('tutor_dni'))) return resposta({ ok: false, error: 'falten dades del tutor' });
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('enviaments') || 0);
  if (n >= MAX_PER_HORA) return resposta({ ok: false, error: 'límit' });
  cache.put('enviaments', String(n + 1), 3600);

  const idioma = net('idioma') === 'es' ? 'es' : 'ca';
  const url = /^https:\/\/medicsmollerussa\.com\//.test(net('url')) ? net('url') : 'https://medicsmollerussa.com/consentiment-general/';
  const ara = new Date();
  const cos = 'Dn./a ' + net('nom') + ' con DNI / NIE ' + dni + ' doy mi consentimiento expreso de acuerdo con lo expuesto en ' + url
    + '\n\n' + CONSENT_TEXT[idioma]
    + '\n\nMenor de 16 años? ' + (menor ? 'Sí' : 'No')
    + '\n\nNombre y apellidos del padre/madre/tutor legal: ' + (menor ? net('tutor') : 'N/A')
    + '\nDNI / NIE del padre/madre/tutor legal: ' + (menor ? net('tutor_dni') : 'N/A')
    + (menor ? '\nDNI / NIE del menor: ' + (senseDni ? 'No tiene' : dni) : '')
    + '\n\nFecha de nacimiento del paciente: ' + net('naixement')
    + '\nCorreo electrónico: ' + email
    + '\nIdioma del formulario: ' + (idioma === 'es' ? 'castellano' : 'catalán')
    + '\n\n---\n\n' + (idioma === 'es' ? 'Fecha: ' : 'Data: ') + Utilities.formatDate(ara, 'Europe/Madrid', 'dd/MM/yyyy')
    + '\nHora: ' + Utilities.formatDate(ara, 'Europe/Madrid', 'HH:mm')
    + '\n' + (idioma === 'es' ? 'URL de la página: ' : 'URL de la pàgina: ') + url;

  MailApp.sendEmail(CONSENT_CENTRE, net('nom') + ' acepta consentimiento informado', cos, { name: 'Mèdics Mollerussa', replyTo: CONSENT_REPLY });
  correuPacient({ idioma, email, nom: net('nom'), dni, senseDni, naixement: net('naixement'), menor, tutor: net('tutor'), tutorDni: net('tutor_dni'), ara, url });
  return resposta({ ok: true });
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Correu al pacient: text amable, PDF del consentiment adjunt i petició de ressenya. */
function correuPacient(d) {
  const es = d.idioma === 'es';
  const quan = Utilities.formatDate(d.ara, 'Europe/Madrid', 'dd/MM/yyyy HH:mm') + ' h';
  const nomPila = d.nom.split(/\s+/)[0];
  const L = es ? {
    subj: 'Tu consentimiento informado · Mèdics Mollerussa', hola: 'Hola, ' + nomPila + ':',
    gracies: 'Gracias por rellenar el consentimiento informado. Te adjuntamos el documento firmado en PDF para que lo tengas guardado.',
    pac: 'Paciente', data: 'Firmado el', dubtes: 'Si tienes cualquier duda, llámanos al 973 71 16 41 o escríbenos por WhatsApp.',
    ress: 'Cuando hayas venido, si te hemos atendido bien, nos ayudaría mucho que nos dejaras una reseña en Google. Solo es un minuto.',
    boto: 'Deja tu reseña en Google', adeu: 'Hasta pronto,', equip: 'El equipo de Mèdics Mollerussa',
    pdf: 'Consentimiento informado', declara: 'Declaración', dades: 'Datos', tut: 'Padre, madre o tutor legal', naix: 'Fecha de nacimiento', sense: 'no tiene DNI ni NIE',
    acc: 'Aceptado por vía electrónica en', fitxer: 'Consentimiento informado'
  } : {
    subj: 'El teu consentiment informat · Mèdics Mollerussa', hola: 'Hola, ' + nomPila + ',',
    gracies: "Gràcies per omplir el consentiment informat. T'adjuntem el document signat en PDF perquè el tinguis guardat.",
    pac: 'Pacient', data: 'Signat el', dubtes: "Si tens qualsevol dubte, truca'ns al 973 71 16 41 o escriu-nos per WhatsApp.",
    ress: "Quan hagis vingut, si t'hem atès bé, ens ajudaria molt que ens deixessis una ressenya a Google. Només és un minut.",
    boto: 'Deixa la teva ressenya a Google', adeu: 'Fins aviat,', equip: "L'equip de Mèdics Mollerussa",
    pdf: 'Consentiment informat', declara: 'Declaració', dades: 'Dades', tut: 'Pare, mare o tutor legal', naix: 'Data de naixement', sense: 'no té DNI ni NIE',
    acc: 'Acceptat per via electrònica el', fitxer: 'Consentiment informat'
  };
  const peu = 'Mèdics Mollerussa · JM Metges, SL · C/ Muralla, 2, 1.ª planta · 25230 Mollerussa (Lleida) · Tel. 973 71 16 41 · medicsmollerussa.com';

  // ---- PDF del consentiment ----
  const blocs = CONSENT_TEXT[d.idioma].split('\n\n');
  const seccions = blocs.slice(2).map(b => { const i = b.indexOf('\n'); return '<h3>' + esc(b.slice(0, i)) + '</h3><p>' + esc(b.slice(i + 1)) + '</p>'; }).join('');
  const declara = d.menor
    ? (es ? 'Yo, ' + d.tutor + ', con DNI / NIE ' + d.tutorDni + ', como padre, madre o tutor legal de ' + d.nom + (d.senseDni ? '' : ', con DNI / NIE ' + d.dni) + ', doy mi consentimiento expreso de acuerdo con lo expuesto en este documento.'
          : 'Jo, ' + d.tutor + ', amb DNI / NIE ' + d.tutorDni + ', com a pare, mare o tutor legal de ' + d.nom + (d.senseDni ? '' : ', amb DNI / NIE ' + d.dni) + ", dono el meu consentiment exprés d'acord amb el que s'exposa en aquest document.")
    : (es ? 'Yo, ' + d.nom + ', con DNI / NIE ' + d.dni + ', doy mi consentimiento expreso de acuerdo con lo expuesto en este documento.'
          : 'Jo, ' + d.nom + ', amb DNI / NIE ' + d.dni + ", dono el meu consentiment exprés d'acord amb el que s'exposa en aquest document.");
  const fila = (k, v) => '<tr><td class="k">' + esc(k) + '</td><td>' + esc(v) + '</td></tr>';
  const pdfHtml = '<html><head><meta charset="utf-8"><style>'
    + 'body{font-family:Arial,sans-serif;color:#3f3b36;font-size:10.5pt;line-height:1.45;margin:28px 34px}'
    + '.marca{font-size:18pt;color:#66615A;border-left:5px solid #B4CDC5;padding-left:10px;margin-bottom:18px}.marca small{display:block;font-size:9pt;color:#66615A}'
    + 'h1{font-size:16pt;margin:0 0 2px}.sub{font-size:9pt;color:#66615A;margin:0 0 16px}h2{font-size:12pt;margin:18px 0 6px;color:#4f7a6c}h3{font-size:10.5pt;margin:12px 0 3px}p{margin:0 0 6px}'
    + 'table{border-collapse:collapse;width:100%;margin-bottom:6px}td{padding:5px 8px;border-bottom:1px solid #CDE1DA;vertical-align:top}td.k{width:38%;color:#66615A}'
    + '.decl{background:#F1F5F4;border-left:4px solid #B4CDC5;padding:10px 12px;margin:8px 0 4px}.peu{margin-top:22px;font-size:8.5pt;color:#66615A;border-top:1px solid #CDE1DA;padding-top:8px}'
    + '</style></head><body>'
    + '<div class="marca">mèdics mollerussa<small>JM Metges, SL · CIF B26882555</small></div>'
    + '<h1>' + esc(blocs[0]) + '</h1><p class="sub">' + esc(blocs[1]) + '</p>'
    + '<h2>' + L.dades + '</h2><table>' + fila(L.pac, d.nom) + fila('DNI / NIE', d.senseDni ? L.sense : d.dni) + fila(L.naix, d.naixement)
    + (d.menor ? fila(L.tut, d.tutor + ' · DNI / NIE ' + d.tutorDni) : '') + fila(L.acc, quan) + fila('Web', d.url) + '</table>'
    + '<h2>' + L.declara + '</h2><div class="decl">' + esc(declara) + '</div>'
    + '<h2>' + L.pdf + '</h2>' + seccions
    + '<div class="peu">' + esc(peu) + '</div></body></html>';
  const pdf = Utilities.newBlob(pdfHtml, 'text/html', 'consentiment.html').getAs('application/pdf')
    .setName(L.fitxer + ' - ' + d.nom.replace(/[\\/:*?"<>|]/g, '') + '.pdf');

  // ---- Correu ----
  const html = '<div style="font-family:Raleway,Arial,sans-serif;color:#3f3b36;font-size:15px;line-height:1.55;max-width:560px">'
    + '<p style="font-size:17px;margin:0 0 14px">' + esc(L.hola) + '</p>'
    + '<p style="margin:0 0 16px">' + esc(L.gracies) + '</p>'
    + '<div style="background:#F1F5F4;border-left:4px solid #B4CDC5;border-radius:6px;padding:12px 16px;margin:0 0 18px">'
    + '<div><span style="color:#66615A">' + L.pac + ':</span> <b>' + esc(d.nom) + '</b></div>'
    + '<div><span style="color:#66615A">' + L.data + ':</span> ' + quan + '</div></div>'
    + '<p style="margin:0 0 22px">' + esc(L.dubtes) + '</p>'
    + '<div style="border-top:1px solid #CDE1DA;padding-top:18px;margin:0 0 22px">'
    + '<p style="margin:0 0 12px">⭐ ' + esc(L.ress) + '</p>'
    + '<a href="' + RESSENYA_URL + '" style="display:inline-block;background:#3f3b36;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:99px;font-weight:600">' + esc(L.boto) + '</a></div>'
    + '<p style="margin:0">' + esc(L.adeu) + '<br><b>' + esc(L.equip) + '</b></p>'
    + '<div style="margin-top:24px;border-left:4px solid #B4CDC5;padding-left:10px;color:#66615A;font-size:13px">'
    + '<b style="font-size:15px">Mèdics Mollerussa</b><br>JM Metges, SL<br>C/ Muralla, 2, 1.ª planta<br>25230 Mollerussa (Lleida)<br>Tel. 973 71 16 41<br>'
    + '<a href="https://medicsmollerussa.com" style="color:#66615A;text-decoration:underline;text-decoration-color:#B4CDC5">medicsmollerussa.com</a></div></div>';
  const text = L.hola + '\n\n' + L.gracies + '\n\n' + L.pac + ': ' + d.nom + '\n' + L.data + ': ' + quan + '\n\n' + L.dubtes
    + '\n\n' + L.ress + '\n' + RESSENYA_URL + '\n\n' + L.adeu + '\n' + L.equip + '\n\n' + peu;
  MailApp.sendEmail(d.email, L.subj, text, { htmlBody: html, attachments: [pdf], name: 'Mèdics Mollerussa', replyTo: CONSENT_REPLY });
}

function doGet() {
  return resposta({ ok: true, info: 'Formulari de cita de Mèdics Mollerussa' });
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- COMPTADOR DE VISITES ----------
// Cada pàgina vista de medicsmollerussa.com s'apunta al full «Visites web - medicsmollerussa.com» (Drive del compte).
// No es guarda cap dada personal: ni IP, ni galetes, ni identificadors. Només pàgina, hora, origen i tipus de dispositiu.
const VISITES_FULL = '18lf5L2_yBKZR2quA4a3hvKKvdIiSKp4-IRDAdusS40g';
const MAX_VISITES_HORA = 2000;
const RESUM_VERSIO = '4'; // si canvia, el resum es torna a fer sol amb la visita següent

function visita(p) {
  const net = (k, n) => String(p[k] || '').replace(/[\r\n\t]/g, ' ').trim().slice(0, n || 120);
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('visites') || 0);
  if (n >= MAX_VISITES_HORA) return resposta({ ok: false });
  cache.put('visites', String(n + 1), 3600);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const full = SpreadsheetApp.openById(VISITES_FULL);
    let fv = full.getSheetByName('Visites');
    if (!fv) { prepararEstadistiques(); fv = full.getSheetByName('Visites'); }
    const pag = net('pagina', 200).replace(/^[=+\-@]/, "'$&");
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty('resum') !== RESUM_VERSIO) { props.setProperty('resum', RESUM_VERSIO); prepararEstadistiques(); }
    fv.appendRow([new Date(), pag, net('idioma', 2) === 'es' ? 'castellà' : 'català', net('origen'), net('detall').replace(/^[=+\-@]/, "'$&"), net('dispositiu', 20), net('entrada', 3) === 'si' ? 'Sí' : 'No']);
  } finally {
    lock.releaseLock();
  }
  return resposta({ ok: true });
}

/** Crea les pestanyes «Resum» i «Visites» del full. Executa-la un cop per donar permisos. Torna a fer el resum sense esborrar cap visita. */
function prepararEstadistiques() {
  const full = SpreadsheetApp.openById(VISITES_FULL);
  full.setSpreadsheetTimeZone('Europe/Madrid');
  let fv = full.getSheetByName('Visites');
  if (!fv) {
    fv = full.insertSheet('Visites');
    fv.getRange(1, 1, 1, 7).setValues([['Data i hora', 'Pàgina', 'Idioma', 'Origen', 'Detall', 'Dispositiu', 'Entrada']]).setFontWeight('bold').setBackground('#CDE1DA');
    fv.setFrozenRows(1);
    fv.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
    fv.setColumnWidth(2, 320); fv.setColumnWidth(5, 220);
  }
  let r = full.getSheetByName('Resum');
  if (!r) r = full.insertSheet('Resum', 0);
  r.clear();
  // Segons la configuració regional, el full separa els arguments amb «,» o amb «;».
  // Cada fórmula es prova amb «,» i, si dona error d'anàlisi, es torna a escriure amb «;».
  const errors = [];
  const ambPuntIComa = f => f.replace(/("[^"]*")|,/g, (m, cometes) => cometes || ';');
  const posa = (cel, f) => {
    if (f.charAt(0) !== '=') { cel.setValue(f); return; }
    cel.setFormula(f); SpreadsheetApp.flush();
    if (/^#ERROR/.test(cel.getDisplayValue())) {
      cel.setFormula(ambPuntIComa(f)); SpreadsheetApp.flush();
      if (/^#ERROR/.test(cel.getDisplayValue())) { errors.push(cel.getA1Notation() + ': ' + cel.getFormula()); Logger.log('Fórmula amb error a ' + cel.getA1Notation() + ': ' + f); }
    }
  };
  const d30 = '"&TEXT(TODAY()-29,"yyyy-mm-dd")&"';
  const q = sel => '=IFERROR(QUERY(Visites!A2:G,"' + sel + '",0),"Encara no hi ha dades")';
  r.getRange('A1').setValue('Visites de medicsmollerussa.com').setFontSize(16).setFontWeight('bold').setFontColor('#66615A');
  r.getRange('A2').setValue('Visites = persones que entren al web des de fora (Google, Instagram, WhatsApp…). Pàgines vistes = totes les pàgines que obren.').setFontColor('#8f9e98');
  r.getRange('A4:C4').setValues([['', 'Visites', 'Pàgines vistes']]).setFontWeight('bold');
  const per = [['Avui', 'TODAY()'], ['Últims 7 dies', 'TODAY()-6'], ['Últims 30 dies', 'TODAY()-29'], ['Aquest mes', 'EOMONTH(TODAY(),-1)+1']];
  per.forEach(([nom, des], i) => {
    const f = i + 5;
    [nom, '=COUNTIFS(Visites!A2:A,">="&' + des + ',Visites!G2:G,"Sí")', '=COUNTIFS(Visites!A2:A,">="&' + des + ')'].forEach((x, c) => posa(r.getRange(f, c + 1), x));
  });
  ['Total', '=COUNTIF(Visites!G2:G,"Sí")', '=COUNTA(Visites!A2:A)'].forEach((x, c) => posa(r.getRange(9, c + 1), x));
  r.getRange('A5:A9').setFontWeight('bold');
  const blocs = [
    ['A11', 'Origen de les visites (30 dies)', "select D, count(D) where G = 'Sí' and A >= datetime '" + d30 + " 00:00:00' group by D order by count(D) desc label D 'Origen', count(D) 'Visites'"],
    ['D11', 'Pàgines més vistes (30 dies)', "select B, count(B) where A >= datetime '" + d30 + " 00:00:00' group by B order by count(B) desc limit 25 label B 'Pàgina', count(B) 'Vistes'"],
    ['G11', 'Dispositiu (30 dies)', "select F, count(F) where G = 'Sí' and A >= datetime '" + d30 + " 00:00:00' group by F order by count(F) desc label F 'Dispositiu', count(F) 'Visites'"],
    ['G18', 'Idioma (30 dies)', "select C, count(C) where G = 'Sí' and A >= datetime '" + d30 + " 00:00:00' group by C order by count(C) desc label C 'Idioma', count(C) 'Visites'"],
    ['J11', 'Visites per dia (30 dies)', "select toDate(A), count(A) where G = 'Sí' and A >= datetime '" + d30 + " 00:00:00' group by toDate(A) order by toDate(A) desc label toDate(A) 'Dia', count(A) 'Visites' format toDate(A) 'dd/mm/yyyy'"],
    ['M11', 'Altres webs i campanyes (30 dies)', "select E, count(E) where G = 'Sí' and E <> '' and A >= datetime '" + d30 + " 00:00:00' group by E order by count(E) desc limit 25 label E 'Detall', count(E) 'Visites'"],
    ['P11', 'Visites per mes', "select year(A), month(A)+1, count(A) where G = 'Sí' and A is not null group by year(A), month(A)+1 order by year(A) desc, month(A)+1 desc label year(A) 'Any', month(A)+1 'Mes', count(A) 'Visites'"]
  ];
  blocs.forEach(([cel, titol, sel]) => {
    const c = r.getRange(cel);
    c.setValue(titol).setFontWeight('bold').setFontColor('#66615A');
    posa(c.offset(1, 0), q(sel));
  });
  r.getRange('A12:R12').setFontWeight('bold').setBackground('#F1F5F4');
  r.setColumnWidth(1, 200); r.setColumnWidth(4, 300); r.setColumnWidth(13, 220);
  r.setFrozenRows(9);
  full.setActiveSheet(r);
  r.getRange('A3').setValue(errors.length ? 'Fórmules amb error (' + full.getSpreadsheetLocale() + '): ' + errors.join(' | ') : '').setFontColor('#b00020').setFontSize(8);
  Logger.log('Resum preparat: ' + r.getRange('B9').getDisplayValue() + ' visites, ' + r.getRange('C9').getDisplayValue() + ' pàgines vistes.');
  full.getSheets().forEach(sh => { if (!['Resum', 'Visites'].includes(sh.getName()) && sh.getLastRow() === 0) full.deleteSheet(sh); });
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
