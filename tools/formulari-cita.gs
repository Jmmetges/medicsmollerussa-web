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
}

// ---------- CONSENTIMENT INFORMAT (formulari /consentiment-general/) ----------
// Mateix format que els correus de jmmetges.com: l'arxivat en PDF a INFOMED fa servir l'assumpte «… acepta consentimiento informado».
const CONSENT_CENTRE = 'recepcio@jmmetges.com,jmmetges@jmmetges.com';
const CONSENT_REPLY = 'jmmetges@jmmetges.com';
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
  const cos = (menor
      ? 'Dn./a ' + net('tutor') + ' con DNI / NIE ' + net('tutor_dni') + ', como padre/madre/tutor legal de ' + net('nom') + (senseDni ? ' (sin DNI / NIE)' : ' con DNI / NIE ' + dni) + ', doy mi consentimiento expreso de acuerdo con lo expuesto en ' + url
      : 'Dn./a ' + net('nom') + ' con DNI / NIE ' + dni + ' doy mi consentimiento expreso de acuerdo con lo expuesto en ' + url)
    + '\n\n' + CONSENT_TEXT[idioma]
    + '\n\nMenor de 16 años? ' + (menor ? 'Sí' : 'No')
    + '\n\nNombre y apellidos del padre/madre/tutor legal: ' + (menor ? net('tutor') : 'N/A')
    + '\nDNI / NIE del padre/madre/tutor legal: ' + (menor ? net('tutor_dni') : 'N/A')
    + (menor ? '\nDNI / NIE del menor: ' + (senseDni ? 'No tiene' : dni) : '')
    + '\n\nFecha de nacimiento del paciente: ' + net('naixement')
    + '\nCorreo electrónico: ' + email
    + '\nIdioma del formulario: ' + (idioma === 'es' ? 'castellano' : 'catalán')
    + '\n\n---\n\nData: ' + Utilities.formatDate(ara, 'Europe/Madrid', 'dd/MM/yyyy')
    + '\nHora: ' + Utilities.formatDate(ara, 'Europe/Madrid', 'HH:mm')
    + '\nURL de la pàgina: ' + url;

  MailApp.sendEmail(CONSENT_CENTRE, net('nom') + ' acepta consentimiento informado', cos, { name: 'Mèdics Mollerussa', replyTo: CONSENT_REPLY });
  const intro = idioma === 'es'
    ? 'Hola,\n\nEsta es la copia del consentimiento informado que has aceptado en la web de Mèdics Mollerussa. Guárdala para tu registro. Si tienes cualquier duda, llámanos al 973 71 16 41.\n\n'
    : 'Hola,\n\nAquesta és la còpia del consentiment informat que has acceptat al web de Mèdics Mollerussa. Guarda-la per al teu registre. Si tens qualsevol dubte, truca\'ns al 973 71 16 41.\n\n';
  MailApp.sendEmail(email, idioma === 'es' ? 'Copia de tu consentimiento informado · Mèdics Mollerussa' : 'Còpia del teu consentiment informat · Mèdics Mollerussa',
    intro + cos + '\n\nMèdics Mollerussa · JM Metges, SL\nC/ Muralla, 2, 1.ª planta · 25230 Mollerussa (Lleida) · Tel. 973 71 16 41',
    { name: 'Mèdics Mollerussa', replyTo: CONSENT_REPLY });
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
