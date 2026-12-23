# Aeon Flexx CSS: provenienza e integrazione

- Sorgente: https://github.com/4skinSkywalker/Aeon-Flexx-CSS
- Commit: `923e40a8c1c22c0a5559cb7c5dddb43f179e21af`
- File originale: `aeon-flexx.css` (blob Git `d1ff0f6cb36a16065604f5dcd31813d0ea404087`), copiato senza modifiche in questa cartella.
- Nel commit indicato non è presente un file di licenza: verificare i diritti d'uso con l'autore prima della distribuzione.

Il foglio non è attivato. Importa il font Share Tech Mono da Google Fonts e applica reset e stili globali, anche a selettori condivisi con Bootstrap come `.btn`. Le interazioni dimostrate a monte possono dipendere anche da markup specifico o dal JavaScript del progetto originale, qui non incluso.

Gli stili locali usano variabili `--app-*` e `--bs-*` fornite dagli stili attuali, non da Aeon. Sostituire Thickstrap con Aeon senza un adattamento può quindi rompere layout e componenti; mantenerli entrambi può invece produrre conflitti di cascata. Prima dell'attivazione occorre decidere ordine e convivenza dei fogli, verificare variabili, accessibilità e componenti, e solo allora definire eventuali override di compatibilità. Nessun foglio di compatibilità viene anticipato senza queste verifiche.
