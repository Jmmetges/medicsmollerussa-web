/* AGENDA EN LÍNIA (Infomed)
   apikey: la clau que dona Infomed. És pública per disseny: Infomed la vincula al domini de la web.
   serveis: serveis que tenen agenda en línia a Infomed (mateixos codis que mutues.js).
     fam = Medicina de família · ped = Pediatria · inf = Infermeria · lab = Analítiques
     fis = Fisioteràpia · fri = Fisioteràpia respiratòria infantil · psi = Psicologia · pod = Podologia
     nut = Nutrició · est = Medicina estètica · esp = Revisions esportives · tel = Telemedicina
     crc = Centre de reconeixement de conductors
   Per afegir-ne o treure'n un, edita la llista. */
window.AGENDA = {
  apikey: 'EW1VUWTKC4VGW1X9FJAXP1ZK999OU91L',
  serveis: ['fri', 'crc'],
  alternativa: 'https://jmmetges.com/demana-cita/'
};

/* FORMULARI DE CITA
   url: adreça de l'aplicació web de Google Apps Script (compte medicsmollerussa@gmail.com)
   que envia cada sol·licitud per correu. El codi és a tools/formulari-cita.gs.
   Si està buida o l'enviament falla, el formulari prepara el text perquè el pacient l'enviï per WhatsApp. */
window.FORMULARI = {
  url: 'https://script.google.com/macros/s/AKfycbyeljkkQCJDl_dTeOUhxK8QyUaAl7uqPogtsI2ELEouvsqIYUGObUUj4NoU1chORm-P/exec'
};
