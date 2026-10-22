# Il Giardino Inglese

Sito di **Il Giardino Inglese** di Gioia Tiziani: fioreria e fiori per matrimoni a Feltre (BL).

Sito statico in HTML, CSS e JavaScript, senza build e senza dipendenze da installare.

## Pagine

| File | Pagina |
|---|---|
| `index.html` | Home |
| `matrimoni.html` | Matrimoni & eventi, con modulo per il preventivo |
| `bottega.html` | La bottega |
| `404.html` | Pagina non trovata |

## Struttura

```
assets/
  css/style.css        stile del sito
  css/fonts.css        font (Cormorant Garamond, Allura scritto a mano, Montserrat) caricati in locale
  fonts/               file dei font .woff2
  js/main.js           menu, orari "aperto ora", animazioni
  js/vendor/           GSAP 3.12.5, ScrollTrigger, Lenis 1.1.13
  img/                 foto e logo
```

Font e librerie sono tutti nel repository: il sito non si collega a Google Fonts né ad altri servizi esterni.
La mappa Google della sezione contatti si carica solo quando il visitatore preme "Mostra la mappa".

Altre funzioni: pulsante WhatsApp sempre visibile, galleria Instagram che scorre da sola (le foto sono nel sito e il clic apre il profilo), cursore a forma di fiore su computer e rami disegnati che crescono tra una sezione e l'altra.

## Pubblicare con GitHub Pages

1. Carica tutti i file nella radice del repository, compreso `.nojekyll`.
2. *Settings → Pages → Build and deployment → Source: Deploy from a branch* → branch `main`, cartella `/ (root)` → *Save*.
3. Dopo un paio di minuti il sito è online su `https://<utente>.github.io/<repository>/`.
4. Per un dominio proprio: *Settings → Pages → Custom domain*, poi configura il DNS del dominio come indicato da GitHub.

## Prima di andare online

- **Email:** il modulo e i link usano `info@ilgiardinoinglese.it`. Il dominio `ilgiardinoinglese.it` oggi è di un B&B, non della fioreria: verifica l'indirizzo giusto e sostituiscilo in `index.html`, `matrimoni.html`, `bottega.html` e `assets/js/main.js`.
- **Modulo preventivo:** essendo un sito statico, il modulo apre il programma di posta di chi scrive con il messaggio già compilato. Per ricevere le richieste direttamente si può collegare un servizio come Formspree, cambiando l'`action` del form.
- **Privacy:** il link "Privacy & Cookie Policy" in fondo alle pagine punta a `#`. Va collegato alla pagina della privacy.
- Controlla telefono, indirizzo e orari.

## Provarlo in locale

```bash
python -m http.server 8000
```

Poi apri http://localhost:8000.
