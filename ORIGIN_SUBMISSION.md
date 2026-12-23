<!--
================================================================================
GUÍA RÁPIDA Y APARTADO DE LAS 3 IMÁGENES NECESARIAS (BORRA ESTE BLOQUE COMENTADO AL PEGAR EN EL FORO DE OGAME ORIGIN)

1. IDIOMA Y PLANTILLA:
   - Este archivo adapta tu post aprobado de "scriptexplforionforum" al formato
     oficial en inglés de OGame Origin (clasificación: Web Tool, licencia MIT).
   - Título sugerido para el hilo en OGame Origin:
     OGame ES — OGotcha Battle Report Forum Adapter (WoltLab Suite 6.2)
   - Etiqueta / Label sugerida en OGame Origin:
     External (o Tool / Web Tool)

2. APARTADO PARA LAS 3 IMÁGENES NECESARIAS (carpeta /screenshots):
   Ya dejé 3 capturas reales subidas en la carpeta `screenshots/` para que las
   URLs de abajo funcionen de inmediato, pero si tras tus pruebas en vivo decides
   dejar una versión específica o capturar cómo se ve pegado en el foro OGame ES,
   solo reemplaza estos 3 archivos manteniendo sus nombres:

   - Imagen 1 (`screenshots/01-texto-limpio-y-titulo-tot.png`):
     Vista general con BBCode de OGotcha a la izquierda, título reglamentario
     `[TOT: ...]` autogenerado y resultado en Texto Limpio a la derecha.

   - Imagen 2 (`screenshots/02-marcadores-y-unicode-woltlab.png`):
     Vista de los modos enriquecidos para CKEditor 5 en WoltLab Suite 6.2
     (V1 Marcadores nativos / V2 Iconos Unicode + Negritas) + Toast de copiado.

   - Imagen 3 (`screenshots/03-exportacion-imagen-png-hd.png`):
     Vista de la exportación V3 Imagen PNG HD con los colores clásicos de OGotcha
     (o captura del resultado final previsualizado en el foro OGame ES).
================================================================================
-->

# Tool Information

- **Tool Name:** OGame ES — OGotcha Battle Report Forum Adapter (WoltLab Suite 6.2)

- **Current Version:** 1.1.0

- **Author / Team:** manstac (astac-dev)

- **Website / Repository:** https://github.com/astac-dev/AdaptadorBatallasForoEsOgame

- **Live Web Tool (GitHub Pages):** https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/

- **Support / Contact:** https://github.com/astac-dev/AdaptadorBatallasForoEsOgame/issues

- **License:** MIT License (Free to use, author attribution required — see [LICENSE](https://github.com/astac-dev/AdaptadorBatallasForoEsOgame/blob/main/LICENSE))

- **Download Link:** https://github.com/astac-dev/AdaptadorBatallasForoEsOgame/archive/refs/heads/main.zip *(or use directly in browser via https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/)*

---

# Tool Classification

- [ ] Browser Extension

- [ ] Userscript

- [ ] Desktop Application

- [ ] Mobile Application

- [x] **Web Tool**

- [ ] Other

---

# Browser / Platform Compatibility

- **Supported Browsers / Platforms:**

  - Mozilla Firefox (Desktop & Mobile — Windows, macOS, Linux, Android, iOS)

  - Google Chrome / Chromium (Desktop & Mobile)

  - Microsoft Edge / Brave / Opera / Safari (Desktop & Mobile)

  - Runs natively in the browser via HTTPS (GitHub Pages) or locally offline (`index.html`) without requiring Tampermonkey or any browser extension.

- **Minimum Version Requirements:**

  - Modern browser with ES6+, `BigInt`, `HTML5 Canvas`, `localStorage`, and `Clipboard API` (`ClipboardItem`) support (Firefox 90+, Chrome/Edge 90+, Safari 15.4+).

---

# Supported OGame Languages / Communities

- **Currently Supported Communities:**

  - **OGame ES (Hispanic communities: ES, AR, MX)** — primary target for the current release (`v1.1.0`), built to help players adapt combat reports compacted with **OGotcha (`v5.x`)** for the updated OGame ES forum running **WoltLab Suite™ 6.2.10** (CKEditor 5).

- **Language Independence & Technical Notes:**

  - **Core BBCode tokenizer & visual exporters are language-independent:** BBCode parsing (`[align]`, `[color]`, `[size]`, `[b]`, `[i]`, `[u]`, `[s]`, `[url]`, `[img]`), preservation of literal alliance brackets (`[TAG]`), WoltLab Suite 6.2 native `<mark class="marker-*">` highlight mapping, `<p class="text-center">` paragraph alignment, and the Retina 2x `<canvas>` PNG renderer work with OGotcha BBCode output from **any** OGame community.

  - **Why some helpers are currently Spanish-oriented:**

    1. The web interface labels, buttons, tooltips, and toast notifications are written in Spanish for the Hispanic community.

    2. Automatic official forum thread title calculation (`[TOT: ...] Atacante vs. Defensor (A: ..., D: ...)`), participant nick anonymization (`Atacante` / `Defensor`), and optional Spanish translation of untranslated English lines left by OGotcha 5.1.0 (`At these space coordinates now float...`, `The defender gain a wreckage field of...`, `Debris harvested by...`) match OGame ES combat report phrasing.

  - **Planned Multilingual Roadmap:** Modular locale dictionaries (EN, DE, PL, FR, PT, IT) for UI labels and community-specific battle thread title formats are planned for future updates so players on other WoltLab Suite 6.2 OGame forums can use every helper natively.

---

# Tool Description

A lightweight, **100% client-side static web tool** (`HTML`, `Vanilla CSS`, and `Vanilla JavaScript`, hosted publicly on GitHub Pages) that converts BBCode combat reports generated by **OGotcha (`v5.x`)** into formats compatible with the updated **OGame ES Forum (`WoltLab Suite™ 6.2.10` / CKEditor 5)**.

Following the migration of OGame forums from legacy BBCode editors to WoltLab Suite 6.2's CKEditor 5—where raw BBCode tags (`[align=center]`, `[color=#...]`, `[size=...]`) pasted as text remain unparsed and server-side `FontColor` / `HtmlEmbed` restrictions strip arbitrary inline font colors to preserve light/dark theme contrast—this tool cleanly tokenizes OGotcha's BBCode output (without stripping real alliance brackets such as `[MAF]`) and provides **four ready-to-paste export modes**, automatic **`[TOT]` thread title calculation** with `BigInt` precision, and optional **player nick anonymization**.

---

# Complete Feature List

- ✅ **Safe BBCode Tokenizer (Alliance-Tag Aware):**

  - Strips and converts OGotcha BBCode tags (`[align]`, `[color]`, `[size]`, `[b]`, `[i]`, `[u]`, `[s]`, `[url]`, `[img]`, including browser auto-translated tag variants such as `[alinear='centro']`) while keeping literal brackets for alliance tags (`Engineer Osiris [[i]MAF[/i]]` → `Engineer Osiris [MAF]`) and coordinates intact.

- ✅ **4 WoltLab Suite™ 6.2.10 Export Modes:**

  - **Clean Plain Text (`Texto limpio`):** 100% tag-free plain text guaranteed to work on any forum configuration, with selectable row spacing (*Wide / Double*, *Grouped Blocks*, or *Compact*).

  - **V1 — Native WoltLab 6.2 Highlights (`<mark class="marker-*">`):** Maps OGotcha's colors to WoltLab Suite 6.2's four server-whitelisted theme-adaptive highlight classes (`marker-error`, `marker-success`, `marker-warning`, `marker-info`) combined with native `<p class="text-center">`, `<strong>`, and `<em>` for direct `Ctrl+V` paste into CKEditor 5.

  - **V2 — Semantic Unicode Indicators + Bolds (`🔴` `🟢` `🟠` `🔵`):** Replaces stripped font colors with filter-proof semantic Unicode indicators (`🔴 Atacante`, `🟢 Defensor`, `🟠`/`🔵` fleets, `💥 ¡Destruido!`, `🏆`, `📊`) exportable either as rich centered HTML (`text-center` + `<strong>`) or pure plain text.

  - **V3 — Retina 2x HD PNG Image (`<canvas>`):** Renders the combat report locally on an HTML5 `<canvas>` (`1520px` Retina width) preserving 100% of OGotcha's classic colors (`#ff0000`, `#fc850c`, `#008000`, `#1c84be`, `#3183e7`), ready to copy directly as `image/png` to the clipboard or download as a `.png` file.

- ✅ **Official `[TOT]` Battle Thread Title Generator (`BigInt`):**

  - Automatically extracts all attackers and defenders (single or ACS / SAC) and sums unit losses using arbitrary-precision `BigInt` math to generate the mandatory OGame ES battle thread subject: `[TOT: 384.000] Espacio infinito vs. Engineer Osiris [MAF] (A: 384.000, D: 0)`.

- ✅ **Optional Privacy & Localization Toggles:**

  - One-click switches to **anonymize Attacker and/or Defender nicks** (updating both the report body and the `[TOT]` thread title), remove the OGotcha footer line, and translate untranslated English phrases left by OGotcha 5.1.0 (`At these space coordinates now float...`, `The defender gain a wreckage field of...`, `Debris harvested by...`) into Spanish.

---

# API Usage

- **Does this tool use OGame API data or ingame endpoints?** **No.**

  - **Public OGame API endpoints used:** None (`0` endpoints). Players only paste the already-compacted BBCode text copied from OGotcha.

  - **In-game AJAX / `fetch` / `XMLHttpRequest` requests made:** None (`0` requests). The tool never connects to any OGame server or Gameforge service.

  - **Expected request frequency:** `0` requests/hour.

---

# UI Modifications

**None (`0` in-game or forum UI modifications).**

This project is a **standalone external Web Tool** hosted on GitHub Pages (`https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/`). It does **not** inject scripts into OGame, does **not** run on `*.ogame.gameforge.com`, and never alters gameplay, DOM elements, fleet dispatch, or network traffic.

Its own standalone web page provides:
1. **Top Options & `[TOT]` Thread Title Bar:** Line-spacing selector, toggle switches (*Remove OGotcha footer*, *Translate English lines*, *Hide Attacker nick*, *Hide Defender nick*), and a read-only `[TOT]` title field with one-click copy.
2. **Split Two-Panel Workspace:** Left textarea for pasting raw OGotcha BBCode (*Paste*, *Load Sample*, *Clear*) and right output panel with four export mode tabs (*Texto limpio*, *V1 · Marcadores*, *V2 · Unicode*, *V3 · Imagen PNG*).
3. **Non-Blocking Confirmation Toast:** Bottom-right status toast confirming clipboard copy or PNG download actions.

---

# Screenshots / Demo

> **Required Screenshots Checklist (3 images stored in [`/screenshots`](./screenshots)):**
> 1. `01-texto-limpio-y-titulo-tot.png` — Main two-panel workspace showing OGotcha BBCode input, auto-generated `[TOT]` thread title, and BBCode-free *Texto limpio* output.
> 2. `02-marcadores-y-unicode-woltlab.png` — WoltLab Suite 6.2 formatted export preview (*V1 Native Markers / V2 Unicode Indicators + Bolds*) and clipboard confirmation toast.
> 3. `03-exportacion-imagen-png-hd.png` — *V3 Retina 2x PNG Canvas* export preserving all original OGotcha colors ready for clipboard image paste or `.png` download.

- **Screenshot 1 — Main Workspace, Auto-Generated `[TOT]` Thread Title & Clean Plain Text Output:**

  ![Main workspace with OGotcha BBCode input, TOT thread title generator, and clean plain text output](https://raw.githubusercontent.com/astac-dev/AdaptadorBatallasForoEsOgame/main/screenshots/01-texto-limpio-y-titulo-tot.png)

  `01-texto-limpio-y-titulo-tot.png`

  Direct image URL: `https://raw.githubusercontent.com/astac-dev/AdaptadorBatallasForoEsOgame/main/screenshots/01-texto-limpio-y-titulo-tot.png`

- **Screenshot 2 — WoltLab Suite 6.2 Visual Export Modes (`V1 Native Markers` & `V2 Unicode Indicators + Bolds`) + Copy Toast:**

  ![WoltLab Suite 6.2 visual export mode with Unicode indicators, centering, and copy confirmation toast](https://raw.githubusercontent.com/astac-dev/AdaptadorBatallasForoEsOgame/main/screenshots/02-marcadores-y-unicode-woltlab.png)

  `02-marcadores-y-unicode-woltlab.png`

  Direct image URL: `https://raw.githubusercontent.com/astac-dev/AdaptadorBatallasForoEsOgame/main/screenshots/02-marcadores-y-unicode-woltlab.png`

- **Screenshot 3 — `V3` High-DPI Retina PNG Image Export Preserving Classic OGotcha Colors:**

  ![Retina 2x PNG canvas export preserving all classic OGotcha combat report colors](https://raw.githubusercontent.com/astac-dev/AdaptadorBatallasForoEsOgame/main/screenshots/03-exportacion-imagen-png-hd.png)

  `03-exportacion-imagen-png-hd.png`

  Direct image URL: `https://raw.githubusercontent.com/astac-dev/AdaptadorBatallasForoEsOgame/main/screenshots/03-exportacion-imagen-png-hd.png`

- **Demo / Example Output (Generated Thread Title + Clean Forum Text):**

```text
[TOT: 384.000] Espacio infinito vs. Engineer Osiris [MAF] (A: 384.000, D: 0)

El 23-12-2026 --:--:--, las siguientes flotas se enfrentaron en batalla:

Atacante Espacio infinito

________________________________________________

Nave pequeña de carga 96

_________________________________________

Defensor Engineer Osiris [MAF]

________________________________________________

Cazador ligero 89

Cazador pesado 30

_________________________________________

Después de la batalla…

Atacante Espacio infinito

________________________________________________

Destruido!

_________________________________________

Defensor Engineer Osiris [MAF]

________________________________________________

Cazador ligero 89 ( -0 )

Cazador pesado 30 ( -0 )

_________________________________________

¡El defensor ha ganado la batalla!

El atacante perdió un total de 384.000 unidades.

El defensor perdió un total de 0 unidades.

En estas coordenadas del espacio ahora flotan 0 de metal, 0 de cristal y 0 de deuterio.

La probabilidad de crear luna de los escombros fue 0%.
```

---

# Installation Instructions

No installation, account, or browser extension is required:

1. **Direct Browser Usage (Recommended):**
   - Open **https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/** in any desktop or mobile web browser.

2. **Optional Offline Usage:**
   - Download the repository ZIP (`https://github.com/astac-dev/AdaptadorBatallasForoEsOgame/archive/refs/heads/main.zip`), extract it locally, and double-click `index.html`.

3. **How to use:**
   - Compact your combat report in **OGotcha** using your `cr-es-...` key and copy its standard forum BBCode output.
   - Paste the BBCode into the left panel (**1. Reporte original (OGotcha)**).
   - Optionally toggle spacing, English phrase translation, footer removal, or Attacker/Defender nick hiding, and click **Copiar título** to copy the `[TOT: ...]` thread subject.
   - Select your preferred export tab on the right panel (**Texto limpio**, **V1 · Marcadores**, **V2 · Unicode**, or **V3 · Imagen PNG**), copy or download with one click, and paste directly into the OGame ES forum editor.

---

# Data Handling / Privacy

- **Does the tool store user data locally?**

  - **Minimal UI preferences only (strictly local).** It saves only the state of the 6 UI controls (line spacing, active tab, remove footer, translate English, hide attacker, hide defender) in `localStorage` under a single key (`ogame_es_ogotcha_adapter_prefs_v2`).

  - **Pasted combat reports are never stored** in `localStorage`, `sessionStorage`, `IndexedDB`, or cookies; refreshing or closing the tab clears the report immediately.

- **Does the tool send data to external servers?**

  - **No.** Zero external HTTP/WebSocket requests, zero third-party scripts/CDNs, zero remote image hosts, and zero server-side processing. Everything executes 100% locally inside the user's browser tab.

- **Does the tool use analytics / telemetry?**

  - **No.** No analytics, cookies, crash reporting, fingerprinting, or tracking of any kind.

- **Browser permissions used:**

  - Only standard user-initiated `navigator.clipboard` actions triggered explicitly when clicking the *Paste* or *Copy* buttons (with local DOM selection fallback for offline `file://` usage).

---

# Source Availability

- [x] **Open Source**

- [ ] Closed Source

- [ ] Source available to reviewers upon request

- **Source Format:** Plain, unminified, unobfuscated static files (`index.html`, `styles.css`, and `app.js`) with zero external dependencies or build bundlers, fully readable directly on GitHub for OGame Origin review.

- **Source Link:** https://github.com/astac-dev/AdaptadorBatallasForoEsOgame

---

# Changelog

### Version 1.1.0

- **Added:** Three rich export modes tailored for WoltLab Suite™ 6.2.10 (CKEditor 5): **V1 Native WoltLab Highlights** (`<mark class="marker-*">` + `<p class="text-center">`), **V2 Semantic Unicode Indicators + Bolds**, and **V3 Retina 2x `<canvas>` PNG Image** exporter (clipboard `image/png` copy and `.png` download).

- **Changed:** Removed external font stylesheet links so the live web tool makes strictly `0` external third-party CDN requests.

- **Added:** Official MIT `LICENSE` file and OGame Origin submission documentation.

### Version 1.0.0

- **Added:** Initial release featuring alliance-tag-safe BBCode tokenization, BBCode-free *Texto limpio* export with 3 spacing presets, `BigInt`-based `[TOT]` OGame ES battle thread title generator, optional Spanish translation for untranslated OGotcha 5.1.0 English lines, and one-click Attacker/Defender nick anonymization.

---

# Compliance Declaration

I confirm that this tool:

- [x] Does not automate gameplay

- [x] Does not provide [forbidden functionality](https://forum.origin.ogame.gameforge.com/forum/thread/29-forbidden-features/)

- [x] Does not exceed permitted API usage *(0 API/server requests)*

- [x] Complies with all current OGame Origin tool guidelines

- [x] Is my own work, and was not derived from another developer's tool or source code
