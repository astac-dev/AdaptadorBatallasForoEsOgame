/**
 * Adaptador de Batallas OGotcha -> Foro OGame ES (WoltLab Suite™ 6.2.10)
 * Convierte reportes BBCode de OGotcha en:
 *  1) Texto limpio sin etiquetas rotas para pegar en WoltLab Suite 6.2 (CKEditor 5).
 *  2) HTML enriquecido (WYSIWYG) para pegar colores, negritas y centrado directo en el editor visual.
 *  3) Título reglamentario [TOT: ...] Atacante vs. Defensor (A: ..., D: ...) para la sección Batallas.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'ogame_es_ogotcha_adapter_prefs_v1';

  const SAMPLE_REPORT = `[align=center]
El 23-12-2026 --:--:--, las siguientes flotas se enfrentaron en batalla:


[color=#ff0000][b]Atacante[/b][/color] Espacio infinito
[color=#ff0000]________________________________________________[/color]

[color=#fc850c]Nave pequeña de carga 96[/color]
[color=#ff0000]_________________________________________[/color]

[color=#008000][b]Defensor[/b][/color] Engineer Osiris [[i]MAF[/i]]
[color=#008000]________________________________________________[/color]

[color=#1c84be]Cazador ligero 89[/color]
[color=#1c84be]Cazador pesado 30[/color]
[color=#008000]_________________________________________[/color]


Después de la batalla…

[color=#ff0000][b]Atacante[/b][/color] Espacio infinito
[color=#ff0000]________________________________________________[/color]

Destruido!
[color=#ff0000]_________________________________________[/color]

[color=#008000][b]Defensor[/b][/color] Engineer Osiris [[i]MAF[/i]]
[color=#008000]________________________________________________[/color]

[color=#1c84be]Cazador ligero 89 [b]( -0 )[/b][/color]
[color=#1c84be]Cazador pesado 30 [b]( -0 )[/b][/color]
[color=#008000]_________________________________________[/color]


¡El defensor ha ganado la batalla!

El atacante perdió un total de [color=#3183e7][b]384.000[/b][/color] unidades.
El defensor perdió un total de [color=#3183e7][b]0[/b][/color] unidades.
At these space coordinates now float [color=#3183e7][b]0[/b][/color] metal, [color=#3183e7][b]0[/b][/color] crystal and [color=#3183e7][b]0[/b][/color] deuterium.

La probabilidad de crear luna de los escombros fue [color=#fc850c][b]0[/b][/color]%.


[size=16][color=#3183e7]Resumen de beneficios/pérdidas:[/color][/size]

[size=14][color=#3183e7]Resumen de atacantes[/color][/size]
Metal: [color=#ff0000][b]-192.000[/b][/color]
Cristal: [color=#ff0000][b]-192.000[/b][/color]
Deuterio: [color=#fc850c][b]0[/b][/color]
El atacante ha perdido un total de [color=#fc850c][b]384.000[/b][/color] unidades.

[size=14][color=#3183e7]Resumen de defensores[/color][/size]
Metal: [color=#fc850c][b]0[/b][/color]
Cristal: [color=#fc850c][b]0[/b][/color]
Deuterio: [color=#fc850c][b]0[/b][/color]
El defensor ha tenido un beneficio de [color=#fc850c][b]0[/b][/color] unidades.


[size=10][url=https://ogotcha.oplanet.eu/es]Monitorizado por OGotcha Conversor de Reporte de Batalla 5.1.0[/url][/size][/align]`;

  // Known BBCode tags (includes Spanish variants generated when Chrome auto-translates OGotcha)
  const OPEN_TAG_RE = /^\[(align|alinear|center|left|right|color|size|tamaño|tamano|b|negrita|i|cursiva|u|s|url|img|font|quote)(?:\s*=\s*['"]?([^\]'"]*)['"]?)?\]/i;
  const CLOSE_TAG_RE = /^\[\/\s*(align|alinear|center|left|right|color|size|tamaño|tamano|b|negrita|i|cursiva|u|s|url|img|font|quote)\s*\]/i;

  // English phrases left untranslated by OGotcha 5.1.0 ES locale
  const ENGLISH_RULES = [
    {
      test: /At these space coordinates now float /i,
      apply: (line) => line
        .replace(
          /At these space coordinates now float (.+?) metal, (.+?) crystal and (.+?) deuterium\./gi,
          'En estas coordenadas del espacio ahora flotan $1 de metal, $2 de cristal y $3 de deuterio.'
        )
        .replace(
          /At these space coordinates now float (.+?) metal and (.+?) crystal\./gi,
          'En estas coordenadas del espacio ahora flotan $1 de metal y $2 de cristal.'
        )
        .replace(
          /At these space coordinates now float (.+?) metal\./gi,
          'En estas coordenadas del espacio ahora flotan $1 de metal.'
        )
        .replace(
          /At these space coordinates now float (.+?) crystal\./gi,
          'En estas coordenadas del espacio ahora flotan $1 de cristal.'
        )
        .replace(
          /At these space coordinates now float (.+?) deuterium\./gi,
          'En estas coordenadas del espacio ahora flotan $1 de deuterio.'
        )
    },
    {
      test: /The defender gain(?:s|ed)? a wreckage field of /i,
      apply: (line) => line.replace(
        /The defender gain(?:s|ed)? a wreckage field of (.+?) metal, (.+?) crystal and (.+?)(?: deuterium)?\./gi,
        'El defensor obtiene un campo de pecios de $1 de metal, $2 de cristal y $3 de deuterio.'
      )
    },
    {
      test: /Debris harvested by the attacker\(s\):/i,
      apply: (line) => line.replace(
        /Debris harvested by the attacker\(s\):/gi,
        'Escombros reciclados por el/los atacante(s):'
      )
    },
    {
      test: /The chance for a moon to be created from the debris was /i,
      apply: (line) => line.replace(
        /The chance for a moon to be created from the debris was (.+?)%\./gi,
        'La probabilidad de crear luna de los escombros fue $1%.'
      )
    }
  ];

  /**
   * Normalizes tag aliases (e.g. Spanish Chrome-translated tag names) to canonical BBCode names.
   */
  function normalizeTagName(rawName) {
    const lower = rawName.toLowerCase();
    if (lower === 'alinear') return 'align';
    if (lower === 'tamaño' || lower === 'tamano') return 'size';
    if (lower === 'negrita') return 'b';
    if (lower === 'cursiva') return 'i';
    return lower;
  }

  /**
   * Tokenizes a BBCode string while keeping literal brackets such as alliance tags [MAF] or [[i]MAF[/i]].
   */
  function tokenizeBBCode(input) {
    const tokens = [];
    let idx = 0;
    let tagCount = 0;

    while (idx < input.length) {
      const bracketPos = input.indexOf('[', idx);
      if (bracketPos === -1) {
        tokens.push({ type: 'text', value: input.slice(idx) });
        break;
      }

      if (bracketPos > idx) {
        tokens.push({ type: 'text', value: input.slice(idx, bracketPos) });
        idx = bracketPos;
      }

      const slice = input.slice(idx);
      const openMatch = OPEN_TAG_RE.exec(slice);
      if (openMatch) {
        const tag = normalizeTagName(openMatch[1]);
        const attr = openMatch[2] ? openMatch[2].trim() : '';

        // Handle [img]url[/img] as a dedicated image token so plain text doesn't leak raw image URLs
        if (tag === 'img') {
          const closeImgRe = /^\[img\]([\s\S]*?)\[\/img\]/i;
          const imgMatch = closeImgRe.exec(slice);
          if (imgMatch) {
            tokens.push({ type: 'img', src: imgMatch[1].trim() });
            tagCount += 2;
            idx += imgMatch[0].length;
            continue;
          }
        }

        tokens.push({ type: 'open', tag, attr });
        tagCount += 1;
        idx += openMatch[0].length;
        continue;
      }

      const closeMatch = CLOSE_TAG_RE.exec(slice);
      if (closeMatch) {
        tokens.push({ type: 'close', tag: normalizeTagName(closeMatch[1]) });
        tagCount += 1;
        idx += closeMatch[0].length;
        continue;
      }

      // Literal '[' (for example alliance brackets like [MAF] or coordinates [1:234:5])
      tokens.push({ type: 'text', value: '[' });
      idx += 1;
    }

    return { tokens, tagCount };
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeColor(raw) {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return trimmed;
    if (/^[a-zA-Z]{3,20}$/.test(trimmed)) return trimmed;
    if (/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(trimmed)) return trimmed;
    return null;
  }

  function sanitizeSizePx(raw) {
    const num = parseInt(raw, 10);
    if (Number.isNaN(num)) return null;
    return Math.min(26, Math.max(10, num));
  }

  function sanitizeUrl(raw) {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (/^https?:\/\/[^\s<>"']+$/i.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  /**
   * Renders a single line of BBCode to clean plain text (zero BBCode tags, keeping alliance brackets).
   */
  function lineToPlainText(line) {
    const { tokens, tagCount } = tokenizeBBCode(line);
    let out = '';
    for (const tok of tokens) {
      if (tok.type === 'text') {
        out += tok.value;
      }
    }
    return { text: out.trim(), tagCount };
  }

  /**
   * Renders a single line of BBCode to safe inline HTML suitable for pasting into WoltLab Suite 6.2 (CKEditor 5).
   */
  function lineToInlineHtml(line) {
    const { tokens } = tokenizeBBCode(line);
    const stack = [];
    let html = '';

    const closeTop = () => {
      const entry = stack.pop();
      if (entry && entry.closeHtml) {
        html += entry.closeHtml;
      }
    };

    for (const tok of tokens) {
      if (tok.type === 'text') {
        html += escapeHtml(tok.value);
      } else if (tok.type === 'open') {
        const { tag, attr } = tok;
        if (tag === 'b') {
          html += '<strong>';
          stack.push({ tag, closeHtml: '</strong>' });
        } else if (tag === 'i') {
          html += '<em>';
          stack.push({ tag, closeHtml: '</em>' });
        } else if (tag === 'u') {
          html += '<u>';
          stack.push({ tag, closeHtml: '</u>' });
        } else if (tag === 's') {
          html += '<s>';
          stack.push({ tag, closeHtml: '</s>' });
        } else if (tag === 'color') {
          const safeColor = sanitizeColor(attr);
          if (safeColor) {
            html += `<span style="color: ${escapeHtml(safeColor)};">`;
            stack.push({ tag, closeHtml: '</span>' });
          } else {
            stack.push({ tag, closeHtml: '' });
          }
        } else if (tag === 'size') {
          const px = sanitizeSizePx(attr);
          if (px) {
            html += `<span style="font-size: ${px}px;">`;
            stack.push({ tag, closeHtml: '</span>' });
          } else {
            stack.push({ tag, closeHtml: '' });
          }
        } else if (tag === 'url') {
          const safeHref = sanitizeUrl(attr);
          if (safeHref) {
            html += `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">`;
            stack.push({ tag, closeHtml: '</a>' });
          } else {
            stack.push({ tag, closeHtml: '' });
          }
        } else {
          // Block alignment tags (align, center, etc.) are handled at paragraph level
          stack.push({ tag, closeHtml: '' });
        }
      } else if (tok.type === 'close') {
        // Find matching open tag in stack
        let matchIdx = -1;
        for (let i = stack.length - 1; i >= 0; i -= 1) {
          if (stack[i].tag === tok.tag) {
            matchIdx = i;
            break;
          }
        }
        if (matchIdx !== -1) {
          while (stack.length > matchIdx) {
            closeTop();
          }
        }
      }
    }

    while (stack.length > 0) {
      closeTop();
    }

    return html.trim();
  }

  function isOgotchaFooterLine(plainLine, rawLine) {
    if (!plainLine) return false;
    if (/^(Monitorizado por OGotcha|Powered by .*OGotcha|Convertido por OGotcha)/i.test(plainLine)) {
      return true;
    }
    if (/ogotcha\.(oplanet\.eu|universeview\.be)/i.test(rawLine) && /OGotcha/i.test(plainLine)) {
      return true;
    }
    return false;
  }

  function formatBigIntDots(value) {
    const raw = value.toString();
    return raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function parseUnitsToBigInt(formattedDigits) {
    if (!formattedDigits) return null;
    const digitsOnly = formattedDigits.replace(/[^\d]/g, '');
    if (!digitsOnly) return null;
    try {
      return BigInt(digitsOnly);
    } catch {
      return null;
    }
  }

  /**
   * Main conversion pipeline from raw OGotcha BBCode report to WoltLab Suite 6.2 outputs.
   */
  function convertBattleReport(rawInput, options) {
    const normalizedInput = (rawInput || '').replace(/\r\n?/g, '\n');
    if (!normalizedInput.trim()) {
      return {
        plainText: '',
        richHtml: '',
        threadTitle: '',
        tagsRemoved: 0,
        englishDetected: 0,
        lineCount: 0,
        isCentered: false
      };
    }

    const isCentered = /\[(align|alinear)\s*=\s*['"]?(center|centro)['"]?\]|\[center\]/i.test(normalizedInput);
    const rawLines = normalizedInput.split('\n');

    let englishDetected = 0;
    let totalTagsRemoved = 0;

    // First pass: inspect plain text per line & count English lines + BBCode tags
    const entries = rawLines.map((origLine) => {
      let workingRaw = origLine;
      let matchedEnglish = false;

      for (const rule of ENGLISH_RULES) {
        if (rule.test.test(workingRaw)) {
          matchedEnglish = true;
          if (options.translateEnglish) {
            workingRaw = rule.apply(workingRaw);
          }
        }
      }
      if (matchedEnglish) {
        englishDetected += 1;
      }

      const { text: plain, tagCount } = lineToPlainText(workingRaw);
      totalTagsRemoved += tagCount;

      return {
        raw: workingRaw,
        plain,
        remove: false
      };
    });

    // Helper: find next non-empty plain lines to identify fleet participant headers accurately
    function hasUnderscoreDividerSoon(startIdx) {
      let checked = 0;
      for (let i = startIdx + 1; i < entries.length && checked < 2; i += 1) {
        const p = entries[i].plain;
        if (!p) continue;
        checked += 1;
        if (/^_{10,}$/.test(p)) return true;
      }
      return false;
    }

    const attackers = [];
    const defenders = [];
    let afterBattleReached = false;

    for (let i = 0; i < entries.length; i += 1) {
      const item = entries[i];
      if (!item.plain) continue;

      if (/^(Después de la batalla|After the battle|Po bitwie)/i.test(item.plain)) {
        afterBattleReached = true;
      }

      // Remove OGotcha footer if requested
      if (options.removeFooter && isOgotchaFooterLine(item.plain, item.raw)) {
        item.remove = true;
        continue;
      }

      // Detect Attacker / Defender fleet headers (always followed by underscore divider within 1-2 non-empty lines)
      const participantMatch = /^(Atacante|Defensor)(?:\s+(.+))?$/.exec(item.plain);
      if (participantMatch && hasUnderscoreDividerSoon(i)) {
        const role = participantMatch[1];
        const playerName = (participantMatch[2] || '').trim();

        if (!afterBattleReached && playerName) {
          if (role === 'Atacante' && !attackers.includes(playerName)) {
            attackers.push(playerName);
          } else if (role === 'Defensor' && !defenders.includes(playerName)) {
            defenders.push(playerName);
          }
        }

        if (role === 'Atacante' && options.hideAttacker) {
          item.plain = 'Atacante';
          item.raw = '[color=#ff0000][b]Atacante[/b][/color]';
        } else if (role === 'Defensor' && options.hideDefender) {
          item.plain = 'Defensor';
          item.raw = '[color=#008000][b]Defensor[/b][/color]';
        }
      }
    }

    // Extract attacker/defender unit losses for official OGame ES thread title
    let attackerLossStr = null;
    let defenderLossStr = null;

    for (const item of entries) {
      if (item.remove || !item.plain) continue;
      if (!attackerLossStr) {
        const mAtt = /^El atacante perdió un total de ([\d.]+) unidades/i.exec(item.plain);
        if (mAtt) attackerLossStr = mAtt[1];
      }
      if (!defenderLossStr) {
        const mDef = /^El defensor perdió un total de ([\d.]+) unidades/i.exec(item.plain);
        if (mDef) defenderLossStr = mDef[1];
      }
    }

    let threadTitle = '';
    if (attackers.length > 0 || defenders.length > 0 || attackerLossStr || defenderLossStr) {
      const attLabel = options.hideAttacker || attackers.length === 0
        ? 'Atacante'
        : attackers.join(' & ');
      const defLabel = options.hideDefender || defenders.length === 0
        ? 'Defensor'
        : defenders.join(' & ');

      const attBig = parseUnitsToBigInt(attackerLossStr);
      const defBig = parseUnitsToBigInt(defenderLossStr);

      if (attBig !== null && defBig !== null) {
        const totFormatted = formatBigIntDots(attBig + defBig);
        const aFormatted = formatBigIntDots(attBig);
        const dFormatted = formatBigIntDots(defBig);
        threadTitle = `[TOT: ${totFormatted}] ${attLabel} vs. ${defLabel} (A: ${aFormatted}, D: ${dFormatted})`;
      } else {
        threadTitle = `${attLabel} vs. ${defLabel}`;
      }
    }

    // Filter kept lines and trim leading/trailing blank lines
    const kept = entries.filter((e) => !e.remove);
    while (kept.length > 0 && !kept[0].plain) kept.shift();
    while (kept.length > 0 && !kept[kept.length - 1].plain) kept.pop();

    // Group into logical blocks separated by one or more blank lines (used for Standard plain text & Rich HTML)
    const blocks = [];
    let currentBlock = [];
    for (const item of kept) {
      if (!item.plain) {
        if (currentBlock.length > 0) {
          blocks.push(currentBlock);
          currentBlock = [];
        }
      } else {
        currentBlock.push(item);
      }
    }
    if (currentBlock.length > 0) {
      blocks.push(currentBlock);
    }

    // Build Plain Text according to selected spacing mode
    let plainText = '';
    if (options.spacing === 'double') {
      // Every non-empty line separated by an empty line (matches forum rendered paragraph spacing)
      const allNonEmpty = blocks.flat().map((item) => item.plain);
      plainText = allNonEmpty.join('\n\n');
    } else if (options.spacing === 'compact') {
      // Single newline per row (ideal when CKEditor 5 turns each \n into a <p> with margin)
      const allNonEmpty = blocks.flat().map((item) => item.plain);
      plainText = allNonEmpty.join('\n');
    } else {
      // 'standard': keeps fleet blocks grouped and 1 blank line between sections
      plainText = blocks
        .map((blk) => blk.map((item) => item.plain).join('\n'))
        .join('\n\n');
    }

    // Build Rich HTML for WoltLab Suite 6.2.10 CKEditor 5 WYSIWYG paste & live preview
    const pAlignStyle = isCentered ? ' style="text-align: center;"' : '';
    const richHtml = blocks
      .map((blk) => {
        const innerLines = blk
          .map((item) => lineToInlineHtml(item.raw))
          .filter(Boolean);
        return `<p${pAlignStyle}>${innerLines.join('<br>')}</p>`;
      })
      .join('\n');

    const nonEmptyCount = blocks.reduce((acc, blk) => acc + blk.length, 0);

    return {
      plainText,
      richHtml,
      threadTitle,
      tagsRemoved: totalTagsRemoved,
      englishDetected,
      lineCount: nonEmptyCount,
      isCentered
    };
  }

  // =========================================================================
  // Clipboard Helpers (supports HTTPS/GitHub Pages + local file:// fallback)
  // =========================================================================

  async function copyPlainText(text) {
    if (!text) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to textarea fallback
      }
    }

    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    helper.style.pointerEvents = 'none';
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(helper);
    return ok;
  }

  async function copyRichHtml(html, plainFallback) {
    if (!html) return false;

    if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
      try {
        const item = new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plainFallback || ''], { type: 'text/plain' })
        });
        await navigator.clipboard.write([item]);
        return true;
      } catch {
        // Fall through to DOM selection copy
      }
    }

    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.opacity = '0';
    document.body.appendChild(container);

    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(container);
    selection.removeAllRanges();
    selection.addRange(range);

    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }

    selection.removeAllRanges();
    document.body.removeChild(container);
    return ok;
  }

  // =========================================================================
  // UI Initialization & Event Binding
  // =========================================================================

  function loadPreferences() {
    const defaults = {
      spacing: 'double',
      removeFooter: true,
      translateEnglish: false,
      hideAttacker: false,
      hideDefender: false
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return { ...defaults, ...parsed };
    } catch {
      return defaults;
    }
  }

  function savePreferences(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const elInput = document.getElementById('bbcode-input');
    const elPlainOutput = document.getElementById('plain-output');
    const elVisualPreview = document.getElementById('visual-preview');
    const elThreadTitle = document.getElementById('thread-title-output');

    const elSpacing = document.getElementById('opt-spacing');
    const elRemoveFooter = document.getElementById('opt-remove-footer');
    const elTranslateEn = document.getElementById('opt-translate-en');
    const elHideAttacker = document.getElementById('opt-hide-attacker');
    const elHideDefender = document.getElementById('opt-hide-defender');
    const elEnglishChip = document.getElementById('english-detected-chip');

    const btnSample = document.getElementById('btn-load-sample');
    const btnPaste = document.getElementById('btn-paste-input');
    const btnClear = document.getElementById('btn-clear-input');

    const btnCopyPlain = document.getElementById('btn-copy-plain');
    const btnCopyRich = document.getElementById('btn-copy-rich');
    const btnCopyTitle = document.getElementById('btn-copy-title');

    const tabPlain = document.getElementById('tab-plain');
    const tabVisual = document.getElementById('tab-visual');

    const statInputChars = document.getElementById('stat-input-chars');
    const statTagsCleaned = document.getElementById('stat-tags-cleaned');
    const statOutputLines = document.getElementById('stat-output-lines');

    const toastEl = document.getElementById('copy-toast');
    const toastMsgEl = document.getElementById('copy-toast-msg');

    let toastTimer = null;
    let activeView = 'plain';
    let lastResult = {
      plainText: '',
      richHtml: '',
      threadTitle: ''
    };

    function showToast(message) {
      toastMsgEl.textContent = message;
      toastEl.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 2400);
    }

    // Restore preferences
    const prefs = loadPreferences();
    elSpacing.value = prefs.spacing;
    elRemoveFooter.checked = Boolean(prefs.removeFooter);
    elTranslateEn.checked = Boolean(prefs.translateEnglish);
    elHideAttacker.checked = Boolean(prefs.hideAttacker);
    elHideDefender.checked = Boolean(prefs.hideDefender);

    function currentOptions() {
      return {
        spacing: elSpacing.value,
        removeFooter: elRemoveFooter.checked,
        translateEnglish: elTranslateEn.checked,
        hideAttacker: elHideAttacker.checked,
        hideDefender: elHideDefender.checked
      };
    }

    function setViewMode(mode) {
      activeView = mode;
      const isPlain = mode === 'plain';
      tabPlain.setAttribute('aria-selected', isPlain ? 'true' : 'false');
      tabVisual.setAttribute('aria-selected', isPlain ? 'false' : 'true');
      elPlainOutput.hidden = !isPlain;
      elVisualPreview.hidden = isPlain;
    }

    function refreshConversion() {
      const opts = currentOptions();
      savePreferences(opts);

      const raw = elInput.value;
      lastResult = convertBattleReport(raw, opts);

      elPlainOutput.value = lastResult.plainText;
      elThreadTitle.value = lastResult.threadTitle;

      if (lastResult.richHtml) {
        elVisualPreview.innerHTML = lastResult.richHtml;
      } else {
        elVisualPreview.innerHTML =
          '<div class="visual-empty">Pega un reporte de OGotcha a la izquierda para previsualizar cómo quedará en el foro OGame ES.</div>';
      }

      const hasOutput = Boolean(lastResult.plainText);
      btnCopyPlain.disabled = !hasOutput;
      btnCopyRich.disabled = !hasOutput;
      btnCopyTitle.disabled = !lastResult.threadTitle;

      statInputChars.textContent = raw.length.toLocaleString('es-ES');
      statTagsCleaned.textContent = lastResult.tagsRemoved.toLocaleString('es-ES');
      statOutputLines.textContent = lastResult.lineCount.toLocaleString('es-ES');

      if (lastResult.englishDetected > 0) {
        elEnglishChip.hidden = false;
        elEnglishChip.textContent = opts.translateEnglish
          ? `${lastResult.englishDetected} traducida${lastResult.englishDetected > 1 ? 's' : ''}`
          : `${lastResult.englishDetected} en inglés`;
      } else {
        elEnglishChip.hidden = true;
      }
    }

    // Bind events
    elInput.addEventListener('input', refreshConversion);
    [elSpacing, elRemoveFooter, elTranslateEn, elHideAttacker, elHideDefender].forEach((control) => {
      control.addEventListener('change', refreshConversion);
    });

    tabPlain.addEventListener('click', () => setViewMode('plain'));
    tabVisual.addEventListener('click', () => setViewMode('visual'));

    btnSample.addEventListener('click', () => {
      elInput.value = SAMPLE_REPORT;
      refreshConversion();
      showToast('Reporte de ejemplo cargado');
    });

    btnPaste.addEventListener('click', async () => {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        elInput.focus();
        showToast('Usa Ctrl+V / Cmd+V directamente en el cuadro de entrada');
        return;
      }
      try {
        const clipText = await navigator.clipboard.readText();
        if (clipText) {
          elInput.value = clipText;
          refreshConversion();
          showToast('Reporte pegado desde el portapapeles');
        } else {
          showToast('El portapapeles está vacío');
        }
      } catch {
        elInput.focus();
        showToast('Pega con Ctrl+V directamente en el cuadro de entrada');
      }
    });

    btnClear.addEventListener('click', () => {
      elInput.value = '';
      refreshConversion();
      elInput.focus();
    });

    btnCopyPlain.addEventListener('click', async () => {
      const ok = await copyPlainText(lastResult.plainText);
      showToast(
        ok
          ? 'Texto limpio copiado — listo para pegar en el foro OGame ES'
          : 'No se pudo copiar automáticamente; selecciona el texto y usa Ctrl+C'
      );
    });

    btnCopyRich.addEventListener('click', async () => {
      const ok = await copyRichHtml(lastResult.richHtml, lastResult.plainText);
      showToast(
        ok
          ? 'Formato visual (colores y negritas) copiado para el editor WoltLab 6.2'
          : 'No se pudo copiar el formato enriquecido en este navegador'
      );
    });

    btnCopyTitle.addEventListener('click', async () => {
      const ok = await copyPlainText(lastResult.threadTitle);
      showToast(
        ok
          ? 'Título [TOT] copiado para el asunto del hilo'
          : 'No se pudo copiar el título automáticamente'
      );
    });

    // Load sample report initially so the user sees the tool in action right away
    elInput.value = SAMPLE_REPORT;
    setViewMode('plain');
    refreshConversion();
  });
})();
