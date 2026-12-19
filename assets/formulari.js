/* FORMULARI DE CITA
   url: adreça de l'aplicació web de Google Apps Script (compte medicsmollerussa@gmail.com)
   que envia cada sol·licitud per correu. El codi és a tools/formulari-cita.gs.
   Si està buida o l'enviament falla, el formulari prepara el text perquè el pacient l'enviï per WhatsApp. */
window.FORMULARI = {
  /* serveis que es demanen per WhatsApp (no pel formulari). Mateixos codis que mutues.js:
     fam medicina de família · ped pediatria · inf infermeria · lab analítiques · fis fisioteràpia
     fri fisioteràpia respiratòria infantil · psi psicologia · pod podologia · nut nutrició
     est medicina estètica · esp revisions esportives · rml reconeixements laborals · tel telemedicina
     crc centre de reconeixement de conductors
     Si en canvies algun, cal canviar també els botons de la pàgina del servei. */
  whatsapp: ['fam', 'ped', 'inf', 'lab', 'fri', 'pod', 'crc'],
  url: 'https://script.google.com/macros/s/AKfycbyNt5euBNUflj0ysuXyT9uKbAYJDTPE4xk_Wa0udp_Es9qhI6lfiKxmcXAIIfr4d2Us/exec'
};
