/**
 * Adaptador de Batallas OGotcha -> Foro OGame ES (WoltLab Suite™ 6.2.10)
 *
 * Incluye el modo base + las 3 versiones de exportación para WoltLab Suite 6.2:
 *  - Texto limpio: sin ninguna etiqueta BBCode.
 *  - V1 · Marcadores WoltLab: usa <mark class="marker-*"> y <p class="text-center"> permitidos por el filtro PHP de WoltLab 6.2.
 *  - V2 · Iconos Unicode + Negritas: indicadores visuales de color (🔴, 🟢, 🟠, 🔵) + <p class="text-center"> y <strong>.
 *  - V3 · Imagen PNG HD: renderizado en <canvas> Retina 2x con todos los colores originales de OGotcha para copiar o descargar.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'ogame_es_ogotcha_adapter_prefs_v2';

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

  const MODE_DESCRIPTIONS = {
    plain:
      '<strong>Texto limpio:</strong> sin ninguna etiqueta BBCode. Seguro al 100 % en cualquier configuración del foro.',
    markers:
      '<strong>V1 · Marcadores WoltLab 6.2:</strong> usa los 4 resaltadores oficiales (<code>marker-error</code>, <code>marker-success</code>, <code>marker-warning</code>, <code>marker-info</code>) y centrado <code>text-center</code>. Pégalo con Ctrl+V.',
    unicode:
      '<strong>V2 · Iconos Unicode + Negritas:</strong> indicadores de color en texto (<code>🔴</code>, <code>🟢</code>, <code>🟠</code>, <code>🔵</code>) imposibles de filtrar, con opción de negritas y centrado nativo.',
    image:
      '<strong>V3 · Imagen PNG HD:</strong> dibuja el reporte con todos los colores clásicos de OGotcha en alta definición para pegarlo como imagen (Ctrl+V) o descargarlo.'
  };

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

  function normalizeTagName(rawName) {
    const lower = rawName.toLowerCase();
    if (lower === 'alinear') return 'align';
    if (lower === 'tamaño' || lower === 'tamano') return 'size';
    if (lower === 'negrita') return 'b';
    if (lower === 'cursiva') return 'i';
    return lower;
  }

  /**
   * Tokenizes BBCode while preserving literal brackets such as alliance tags [MAF] or [[i]MAF[/i]].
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

  function sanitizeUrl(raw) {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (/^https?:\/\/[^\s<>"']+$/i.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  /**
   * Parses hex or named BBCode color to RGB and maps it to one of WoltLab Suite 6.2's
   * 4 native whitelisted highlight classes: marker-error, marker-success, marker-warning, marker-info.
   */
  function colorToWoltlabMarkerClass(rawColor) {
    const safe = sanitizeColor(rawColor);
    if (!safe) return null;
    const lower = safe.toLowerCase();

    const namedMap = {
      red: 'marker-error',
      crimson: 'marker-error',
      darkred: 'marker-error',
      green: 'marker-success',
      lime: 'marker-success',
      darkgreen: 'marker-success',
      orange: 'marker-warning',
      yellow: 'marker-warning',
      gold: 'marker-warning',
      blue: 'marker-info',
      cyan: 'marker-info',
      dodgerblue: 'marker-info',
      deepskyblue: 'marker-info'
    };
    if (namedMap[lower]) return namedMap[lower];

    let r = null;
    let g = null;
    let b = null;

    if (lower.startsWith('#')) {
      const hex = lower.slice(1);
      if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
      } else if (hex.length >= 6) {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
      }
    } else {
      const rgbMatch = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(lower);
      if (rgbMatch) {
        r = Number(rgbMatch[1]);
        g = Number(rgbMatch[2]);
        b = Number(rgbMatch[3]);
      }
    }

    if (r === null || g === null || b === null) return null;

    // Classify into Red (error), Orange/Yellow (warning), Green (success), Blue/Cyan (info)
    if (b > r + 25 && b >= g - 30) return 'marker-info';
    if (g > r + 25 && g >= b) return 'marker-success';
    if (r > 160 && g >= 85 && b < 110) return 'marker-warning';
    if (r > 150 && g < 85 && b < 100) return 'marker-error';

    return null;
  }

  /**
   * Maps OGotcha BBCode [size=N] to WoltLab Suite 6.2 discrete allowed fontSize options [12, default, 18, 23, 28].
   */
  function mapToWoltlabFontSize(rawSize) {
    const num = parseInt(rawSize, 10);
    if (Number.isNaN(num)) return null;
    if (num <= 11) return 12;
    if (num >= 25) return 28;
    if (num >= 20) return 23;
    if (num >= 15) return 18;
    return null; // 12-14 -> default body size (we add <strong> for size 14 headings)
  }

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
   * Converts a BBCode line into styled inline runs for V1 (WoltLab <mark>), V2 (Unicode rich), and V3 (Canvas PNG).
   */
  function lineToStyledSegments(line) {
    const { tokens } = tokenizeBBCode(line);
    const stateStack = [];
    const currentState = () => {
      const state = {
        color: null,
        size: null,
        bold: false,
        italic: false,
        underline: false,
        strike: false,
        href: null
      };
      for (const item of stateStack) {
        if (item.tag === 'b') state.bold = true;
        else if (item.tag === 'i') state.italic = true;
        else if (item.tag === 'u') state.underline = true;
        else if (item.tag === 's') state.strike = true;
        else if (item.tag === 'color' && item.val) state.color = item.val;
        else if (item.tag === 'size' && item.val) state.size = item.val;
        else if (item.tag === 'url' && item.val) state.href = item.val;
      }
      return state;
    };

    const segments = [];

    for (const tok of tokens) {
      if (tok.type === 'text') {
        if (!tok.value) continue;
        segments.push({
          text: tok.value,
          ...currentState()
        });
      } else if (tok.type === 'open') {
        let val = null;
        if (tok.tag === 'color') val = sanitizeColor(tok.attr);
        else if (tok.tag === 'size') {
          const n = parseInt(tok.attr, 10);
          val = Number.isNaN(n) ? null : Math.min(28, Math.max(10, n));
        } else if (tok.tag === 'url') val = sanitizeUrl(tok.attr);
        stateStack.push({ tag: tok.tag, val });
      } else if (tok.type === 'close') {
        for (let i = stateStack.length - 1; i >= 0; i -= 1) {
          if (stateStack[i].tag === tok.tag) {
            stateStack.splice(i);
            break;
          }
        }
      }
    }

    return segments;
  }

  /**
   * Renders a BBCode line into V1 WoltLab Suite 6.2 HTML (<mark class="marker-*">, <strong>, <em>, discrete font-size).
   * Skips wrapping pure underscore dividers in <mark> so dividers remain clean.
   */
  function lineToWoltlabMarkersHtml(line, plainLine) {
    const isDivider = /^_{6,}$/.test(plainLine);
    const segments = lineToStyledSegments(line);
    let html = '';

    for (const seg of segments) {
      let chunk = escapeHtml(seg.text);
      if (!chunk) continue;

      const isWhitespaceOrUnderscores = /^[\s_]+$/.test(seg.text);

      if (seg.bold || (seg.size && seg.size >= 14 && !isWhitespaceOrUnderscores)) {
        chunk = `<strong>${chunk}</strong>`;
      }
      if (seg.italic) {
        chunk = `<em>${chunk}</em>`;
      }
      if (seg.underline) {
        chunk = `<u>${chunk}</u>`;
      }
      if (seg.strike) {
        chunk = `<s>${chunk}</s>`;
      }

      if (!isDivider && !isWhitespaceOrUnderscores && seg.color) {
        const markerClass = colorToWoltlabMarkerClass(seg.color);
        if (markerClass) {
          chunk = `<mark class="${markerClass}">${chunk}</mark>`;
        }
      }

      if (seg.size) {
        const wlSize = mapToWoltlabFontSize(seg.size);
        if (wlSize) {
          chunk = `<span style="font-size: ${wlSize}px;">${chunk}</span>`;
        }
      }

      if (seg.href) {
        chunk = `<a href="${escapeHtml(seg.href)}" target="_blank" rel="noopener noreferrer">${chunk}</a>`;
      }

      html += chunk;
    }

    return html.trim();
  }

  /**
   * Renders a BBCode line preserving ONLY structural formatting (<strong>, <em>, <a>) without colors/markers.
   * Used by V2 Unicode Rich mode so bolds, italics ([MAF]), and links paste cleanly into WoltLab 6.2.
   */
  function lineToStructuralHtml(line) {
    const segments = lineToStyledSegments(line);
    let html = '';

    for (const seg of segments) {
      let chunk = escapeHtml(seg.text);
      if (!chunk) continue;

      if (seg.bold || (seg.size && seg.size >= 14)) {
        chunk = `<strong>${chunk}</strong>`;
      }
      if (seg.italic) {
        chunk = `<em>${chunk}</em>`;
      }
      if (seg.underline) {
        chunk = `<u>${chunk}</u>`;
      }
      if (seg.strike) {
        chunk = `<s>${chunk}</s>`;
      }
      if (seg.href) {
        chunk = `<a href="${escapeHtml(seg.href)}" target="_blank" rel="noopener noreferrer">${chunk}</a>`;
      }

      html += chunk;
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
   * Decorates kept battle entries for V2 (Unicode color indicators + structural bolds).
   */
  function buildUnicodeOutputs(blocks, options, isCentered) {
    const TACTICAL_DIVIDER = '──────────────────────────────';
    let activeSide = null;
    let dividersInSide = 0;

    const decoratedBlocks = blocks.map((blk) =>
      blk.map((item) => {
        const p = item.plain;

        // Underscore divider
        if (/^_{10,}$/.test(p)) {
          if (activeSide) {
            dividersInSide += 1;
            if (dividersInSide >= 2) {
              activeSide = null;
              dividersInSide = 0;
            }
          }
          return {
            plain: TACTICAL_DIVIDER,
            html: `<span class="unicode-divider">${TACTICAL_DIVIDER}</span>`
          };
        }

        // Participant fleet headers
        if (item.participantRole === 'Atacante') {
          activeSide = 'attacker';
          dividersInSide = 0;
          return {
            plain: `🔴 ${p}`,
            html: `🔴 ${lineToStructuralHtml(item.raw)}`
          };
        }
        if (item.participantRole === 'Defensor') {
          activeSide = 'defender';
          dividersInSide = 0;
          return {
            plain: `🟢 ${p}`,
            html: `🟢 ${lineToStructuralHtml(item.raw)}`
          };
        }

        // Destroyed line
        if (/^¡?Destruido!?$/i.test(p)) {
          return {
            plain: '💥 ¡Destruido!',
            html: '💥 <strong>¡Destruido!</strong>'
          };
        }

        // Inside an active fleet block (ships, defenses, or tech line)
        if (activeSide) {
          if (/^(Armas|Weapons|Broń):/i.test(p)) {
            return {
              plain: `⚙️ ${p}`,
              html: `⚙️ ${lineToStructuralHtml(item.raw)}`
            };
          }
          const dot = activeSide === 'attacker' ? '🟠' : '🔵';
          return {
            plain: `${dot} ${p}`,
            html: `${dot} ${lineToStructuralHtml(item.raw)}`
          };
        }

        // Battle timestamp intro
        if (/flotas se enfrentaron en batalla/i.test(p)) {
          return {
            plain: `⚔️ ${p}`,
            html: `⚔️ <strong>${escapeHtml(p)}</strong>`
          };
        }

        // After the battle transition
        if (/^(Después de la batalla|After the battle)/i.test(p)) {
          return {
            plain: `⏱️ ${p}`,
            html: `⏱️ <strong>${escapeHtml(p)}</strong>`
          };
        }

        // Battle outcome
        if (/ha ganado la batalla|termina en empate/i.test(p)) {
          return {
            plain: `🏆 ${p}`,
            html: `🏆 <strong>${escapeHtml(p)}</strong>`
          };
        }

        // Attacker / Defender total unit loss lines
        if (/^El atacante perdió un total de|^Daño total del atacante/i.test(p)) {
          return {
            plain: `🔴 ${p}`,
            html: `🔴 ${lineToStructuralHtml(item.raw)}`
          };
        }
        if (/^El defensor perdió un total de|^Daño total del defensor/i.test(p)) {
          return {
            plain: `🟢 ${p}`,
            html: `🟢 ${lineToStructuralHtml(item.raw)}`
          };
        }

        // Debris coordinates
        if (/^(At these space coordinates|En estas coordenadas)/i.test(p)) {
          return {
            plain: `🪐 ${p}`,
            html: `🪐 ${lineToStructuralHtml(item.raw)}`
          };
        }

        // Wreckage / Pecio
        if (/^(The defender gain|El defensor obtiene un campo de pecios)/i.test(p)) {
          return {
            plain: `🔧 ${p}`,
            html: `🔧 ${lineToStructuralHtml(item.raw)}`
          };
        }

        // Moon chance
        if (/^La probabilidad de crear luna/i.test(p)) {
          return {
            plain: `🌕 ${p}`,
            html: `🌕 ${lineToStructuralHtml(item.raw)}`
          };
        }

        // Summary headers
        if (/^Resumen de beneficios\/pérdidas/i.test(p)) {
          return {
            plain: `📊 ${p}`,
            html: `📊 <strong>${escapeHtml(p)}</strong>`
          };
        }
        if (/^Resumen de atacantes/i.test(p)) {
          return {
            plain: `🔴 ${p}`,
            html: `🔴 <strong>${escapeHtml(p)}</strong>`
          };
        }
        if (/^Resumen de defensores/i.test(p)) {
          return {
            plain: `🟢 ${p}`,
            html: `🟢 <strong>${escapeHtml(p)}</strong>`
          };
        }

        // Individual resource balance rows (Metal / Cristal / Deuterio)
        const resMatch = /^(Metal|Cristal|Deuterio):\s*(.+)$/i.exec(p);
        if (resMatch) {
          const valStr = resMatch[2].trim();
          let icon = '▫️';
          if (valStr.startsWith('-')) icon = '🔻';
          else if (valStr !== '0') icon = '🔹';
          return {
            plain: `${icon} ${p}`,
            html: `${icon} ${lineToStructuralHtml(item.raw)}`
          };
        }

        return {
          plain: p,
          html: lineToStructuralHtml(item.raw)
        };
      })
    );

    let unicodePlain = '';
    if (options.spacing === 'double') {
      unicodePlain = decoratedBlocks.flat().map((d) => d.plain).join('\n\n');
    } else if (options.spacing === 'compact') {
      unicodePlain = decoratedBlocks.flat().map((d) => d.plain).join('\n');
    } else {
      unicodePlain = decoratedBlocks
        .map((blk) => blk.map((d) => d.plain).join('\n'))
        .join('\n\n');
    }

    const pClass = isCentered ? ' class="text-center"' : '';
    const unicodeHtml = decoratedBlocks
      .map((blk) => `<p${pClass}>${blk.map((d) => d.html).join('<br>')}</p>`)
      .join('\n');

    return { unicodePlain, unicodeHtml };
  }

  /**
   * Main conversion pipeline from raw OGotcha BBCode report to all 4 WoltLab Suite 6.2 outputs.
   */
  function convertBattleReport(rawInput, options) {
    const normalizedInput = (rawInput || '').replace(/\r\n?/g, '\n');
    if (!normalizedInput.trim()) {
      return {
        plainText: '',
        markersHtml: '',
        unicodePlain: '',
        unicodeHtml: '',
        blocks: [],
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
        participantRole: null,
        remove: false
      };
    });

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

      if (options.removeFooter && isOgotchaFooterLine(item.plain, item.raw)) {
        item.remove = true;
        continue;
      }

      const participantMatch = /^(Atacante|Defensor)(?:\s+(.+))?$/.exec(item.plain);
      if (participantMatch && hasUnderscoreDividerSoon(i)) {
        const role = participantMatch[1];
        const playerName = (participantMatch[2] || '').trim();
        item.participantRole = role;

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

    // Official OGame ES thread title [TOT: ...] Atacante vs. Defensor (A: ..., D: ...)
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

    const kept = entries.filter((e) => !e.remove);
    while (kept.length > 0 && !kept[0].plain) kept.shift();
    while (kept.length > 0 && !kept[kept.length - 1].plain) kept.pop();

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

    // 0) Base Plain Text
    let plainText = '';
    if (options.spacing === 'double') {
      plainText = blocks.flat().map((item) => item.plain).join('\n\n');
    } else if (options.spacing === 'compact') {
      plainText = blocks.flat().map((item) => item.plain).join('\n');
    } else {
      plainText = blocks
        .map((blk) => blk.map((item) => item.plain).join('\n'))
        .join('\n\n');
    }

    // 1) V1 · WoltLab Suite 6.2 Native Markers + <p class="text-center">
    const pClassAttr = isCentered ? ' class="text-center"' : '';
    const markersHtml = blocks
      .map((blk) => {
        const innerLines = blk
          .map((item) => lineToWoltlabMarkersHtml(item.raw, item.plain))
          .filter(Boolean);
        return `<p${pClassAttr}>${innerLines.join('<br>')}</p>`;
      })
      .join('\n');

    // 2) V2 · Unicode Indicators + Structural Bolds & Centering
    const { unicodePlain, unicodeHtml } = buildUnicodeOutputs(blocks, options, isCentered);

    const nonEmptyCount = blocks.reduce((acc, blk) => acc + blk.length, 0);

    return {
      plainText,
      markersHtml,
      unicodePlain,
      unicodeHtml,
      blocks,
      threadTitle,
      tagsRemoved: totalTagsRemoved,
      englishDetected,
      lineCount: nonEmptyCount,
      isCentered
    };
  }

  // =========================================================================
  // V3 · High-DPI Canvas Renderer (Original OGotcha Colors -> PNG Image)
  // =========================================================================

  function buildCanvasFont(seg) {
    const sizePx = seg.size || 15;
    const style = seg.italic ? 'italic ' : '';
    const weight = seg.bold || (seg.size && seg.size >= 14) ? '700 ' : '400 ';
    return `${style}${weight}${sizePx}px Inter, system-ui, -apple-system, sans-serif`;
  }

  /**
   * Draws the battle report onto a Retina 2x <canvas> preserving all original OGotcha colors.
   */
  function renderBattleToCanvas(canvas, blocks, isCentered) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { width: 0, height: 0 };

    if (!blocks || blocks.length === 0) {
      canvas.width = 760;
      canvas.height = 180;
      ctx.fillStyle = '#0b101b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6f809a';
      ctx.font = '400 14px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Pega un reporte de OGotcha para generar la imagen PNG', 380, 95);
      return { width: 760, height: 180 };
    }

    const SCALE = 2; // 2x Retina sharpness
    const LOGICAL_WIDTH = 760;
    const PADDING_X = 44;
    const PADDING_Y = 40;
    const MAX_TEXT_WIDTH = LOGICAL_WIDTH - PADDING_X * 2;
    const BLOCK_GAP = 16;

    // Pre-wrap and measure all visual rows
    const visualRows = [];

    blocks.forEach((blk, blkIdx) => {
      blk.forEach((item) => {
        const rawSegments = lineToStyledSegments(item.raw);
        // Break segments into word chunks so long lines wrap cleanly without losing style
        const wordTokens = [];
        for (const seg of rawSegments) {
          const parts = seg.text.split(/(\s+)/);
          for (const part of parts) {
            if (!part) continue;
            wordTokens.push({
              ...seg,
              text: part,
              color: seg.color || '#eaf0f8',
              size: seg.size || 15
            });
          }
        }

        let currentRow = [];
        let currentWidth = 0;

        for (const tok of wordTokens) {
          ctx.font = buildCanvasFont(tok);
          const w = ctx.measureText(tok.text).width;

          if (currentRow.length > 0 && currentWidth + w > MAX_TEXT_WIDTH && tok.text.trim() !== '') {
            visualRows.push({ tokens: currentRow });
            currentRow = [];
            currentWidth = 0;
            if (/^\s+$/.test(tok.text)) continue;
          }

          currentRow.push({ ...tok, width: w });
          currentWidth += w;
        }

        if (currentRow.length > 0) {
          visualRows.push({ tokens: currentRow });
        }
      });

      if (blkIdx < blocks.length - 1) {
        visualRows.push({ spacer: BLOCK_GAP });
      }
    });

    // Compute total logical height
    let totalHeight = PADDING_Y * 2;
    for (const row of visualRows) {
      if (row.spacer) {
        totalHeight += row.spacer;
      } else {
        const maxFont = row.tokens.reduce((m, t) => Math.max(m, t.size || 15), 15);
        row.lineHeight = Math.round(maxFont * 1.52);
        row.maxFont = maxFont;
        totalHeight += row.lineHeight;
      }
    }

    canvas.width = LOGICAL_WIDTH * SCALE;
    canvas.height = totalHeight * SCALE;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

    // Deep-space tactical background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, totalHeight);
    bgGrad.addColorStop(0, '#0d1422');
    bgGrad.addColorStop(0.5, '#0a0f1a');
    bgGrad.addColorStop(1, '#0d1320');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, totalHeight);

    // Subtle top glow & border frame
    const topBarGrad = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, 0);
    topBarGrad.addColorStop(0, '#ef4444');
    topBarGrad.addColorStop(0.5, '#f59e0b');
    topBarGrad.addColorStop(1, '#3183e7');
    ctx.fillStyle = topBarGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, 3);

    ctx.strokeStyle = 'rgba(156, 182, 219, 0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, LOGICAL_WIDTH - 1, totalHeight - 1);

    // Draw each text row
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    let cursorY = PADDING_Y;
    for (const row of visualRows) {
      if (row.spacer) {
        cursorY += row.spacer;
        continue;
      }

      // Trim trailing whitespace width for exact centering
      const rowWidth = row.tokens.reduce((sum, t) => sum + t.width, 0);
      let cursorX = isCentered
        ? Math.max(PADDING_X, (LOGICAL_WIDTH - rowWidth) / 2)
        : PADDING_X;

      const baselineY = cursorY + Math.round(row.maxFont * 0.88);

      for (const tok of row.tokens) {
        ctx.font = buildCanvasFont(tok);
        ctx.fillStyle = tok.color;
        ctx.fillText(tok.text, cursorX, baselineY);
        cursorX += tok.width;
      }

      cursorY += row.lineHeight;
    }

    return {
      width: canvas.width,
      height: canvas.height
    };
  }

  // =========================================================================
  // Clipboard & Download Helpers
  // =========================================================================

  async function copyPlainText(text) {
    if (!text) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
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
        // Fallback below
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

  function canvasToPngBlob(canvas) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  async function copyCanvasAsPng(canvas) {
    if (!navigator.clipboard || !window.ClipboardItem || !window.isSecureContext) {
      return false;
    }
    const blob = await canvasToPngBlob(canvas);
    if (!blob) return false;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      return true;
    } catch {
      return false;
    }
  }

  async function downloadCanvasAsPng(canvas, filename) {
    const blob = await canvasToPngBlob(canvas);
    if (!blob) return false;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'batalla-ogame-es.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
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
      hideDefender: false,
      activeTab: 'markers'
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
      // Ignore private mode restrictions
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const elInput = document.getElementById('bbcode-input');
    const elPlainOutput = document.getElementById('plain-output');
    const elVisualPreview = document.getElementById('visual-preview');
    const elImageStage = document.getElementById('image-stage');
    const elCanvas = document.getElementById('battle-canvas');
    const elCanvasMeta = document.getElementById('canvas-meta');
    const elThreadTitle = document.getElementById('thread-title-output');
    const elModeDescription = document.getElementById('mode-description');

    const elSpacing = document.getElementById('opt-spacing');
    const elRemoveFooter = document.getElementById('opt-remove-footer');
    const elTranslateEn = document.getElementById('opt-translate-en');
    const elHideAttacker = document.getElementById('opt-hide-attacker');
    const elHideDefender = document.getElementById('opt-hide-defender');
    const elEnglishChip = document.getElementById('english-detected-chip');

    const btnSample = document.getElementById('btn-load-sample');
    const btnPaste = document.getElementById('btn-paste-input');
    const btnClear = document.getElementById('btn-clear-input');
    const btnCopyTitle = document.getElementById('btn-copy-title');

    // Mode tabs
    const tabs = {
      plain: document.getElementById('tab-plain'),
      markers: document.getElementById('tab-markers'),
      unicode: document.getElementById('tab-unicode'),
      image: document.getElementById('tab-image')
    };

    // Action groups
    const actionGroups = {
      plain: document.getElementById('actions-plain'),
      markers: document.getElementById('actions-markers'),
      unicode: document.getElementById('actions-unicode'),
      image: document.getElementById('actions-image')
    };

    // Export buttons
    const btnCopyPlain = document.getElementById('btn-copy-plain');
    const btnCopyMarkers = document.getElementById('btn-copy-markers');
    const btnCopyUnicodePlain = document.getElementById('btn-copy-unicode-plain');
    const btnCopyUnicodeRich = document.getElementById('btn-copy-unicode-rich');
    const btnCopyPng = document.getElementById('btn-copy-png');
    const btnDownloadPng = document.getElementById('btn-download-png');

    const statInputChars = document.getElementById('stat-input-chars');
    const statTagsCleaned = document.getElementById('stat-tags-cleaned');
    const statOutputLines = document.getElementById('stat-output-lines');

    const toastEl = document.getElementById('copy-toast');
    const toastMsgEl = document.getElementById('copy-toast-msg');

    let toastTimer = null;
    const prefs = loadPreferences();
    let activeTab = ['plain', 'markers', 'unicode', 'image'].includes(prefs.activeTab)
      ? prefs.activeTab
      : 'markers';

    let lastResult = {
      plainText: '',
      markersHtml: '',
      unicodePlain: '',
      unicodeHtml: '',
      blocks: [],
      threadTitle: '',
      isCentered: true
    };

    function showToast(message) {
      toastMsgEl.textContent = message;
      toastEl.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 2600);
    }

    // Restore control states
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
        hideDefender: elHideDefender.checked,
        activeTab
      };
    }

    function renderActiveView() {
      Object.entries(tabs).forEach(([key, btn]) => {
        btn.setAttribute('aria-selected', key === activeTab ? 'true' : 'false');
      });
      Object.entries(actionGroups).forEach(([key, group]) => {
        group.hidden = key !== activeTab;
      });

      elModeDescription.innerHTML = MODE_DESCRIPTIONS[activeTab] || MODE_DESCRIPTIONS.plain;

      if (activeTab === 'plain') {
        elPlainOutput.hidden = false;
        elVisualPreview.hidden = true;
        elImageStage.hidden = true;
        elPlainOutput.value = lastResult.plainText;
      } else if (activeTab === 'markers') {
        elPlainOutput.hidden = true;
        elVisualPreview.hidden = false;
        elImageStage.hidden = true;
        elVisualPreview.innerHTML = lastResult.markersHtml ||
          '<div class="visual-empty">Pega un reporte de OGotcha a la izquierda para previsualizar V1 (Marcadores WoltLab 6.2).</div>';
      } else if (activeTab === 'unicode') {
        elPlainOutput.hidden = true;
        elVisualPreview.hidden = false;
        elImageStage.hidden = true;
        elVisualPreview.innerHTML = lastResult.unicodeHtml ||
          '<div class="visual-empty">Pega un reporte de OGotcha a la izquierda para previsualizar V2 (Iconos Unicode + Negritas).</div>';
      } else if (activeTab === 'image') {
        elPlainOutput.hidden = true;
        elVisualPreview.hidden = true;
        elImageStage.hidden = false;
        const dims = renderBattleToCanvas(elCanvas, lastResult.blocks, lastResult.isCentered);
        if (lastResult.blocks.length > 0) {
          elCanvasMeta.textContent = `PNG HD Retina (${dims.width} × ${dims.height} px) · Colores originales de OGotcha`;
        } else {
          elCanvasMeta.textContent = 'Sin datos para exportar';
        }
      }
    }

    function refreshConversion() {
      const opts = currentOptions();
      savePreferences(opts);

      const raw = elInput.value;
      lastResult = convertBattleReport(raw, opts);

      elThreadTitle.value = lastResult.threadTitle;

      const hasOutput = Boolean(lastResult.plainText);
      btnCopyPlain.disabled = !hasOutput;
      btnCopyMarkers.disabled = !hasOutput;
      btnCopyUnicodePlain.disabled = !hasOutput;
      btnCopyUnicodeRich.disabled = !hasOutput;
      btnCopyPng.disabled = !hasOutput;
      btnDownloadPng.disabled = !hasOutput;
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

      renderActiveView();
    }

    function switchTab(nextTab) {
      activeTab = nextTab;
      savePreferences(currentOptions());
      renderActiveView();
    }

    // Bind events
    elInput.addEventListener('input', refreshConversion);
    [elSpacing, elRemoveFooter, elTranslateEn, elHideAttacker, elHideDefender].forEach((control) => {
      control.addEventListener('change', refreshConversion);
    });

    Object.entries(tabs).forEach(([key, btn]) => {
      btn.addEventListener('click', () => switchTab(key));
    });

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

    btnCopyTitle.addEventListener('click', async () => {
      const ok = await copyPlainText(lastResult.threadTitle);
      showToast(
        ok
          ? 'Título [TOT] copiado para el asunto del hilo'
          : 'No se pudo copiar el título automáticamente'
      );
    });

    // Export actions per version
    btnCopyPlain.addEventListener('click', async () => {
      const ok = await copyPlainText(lastResult.plainText);
      showToast(
        ok
          ? 'Texto limpio copiado — listo para pegar en el foro OGame ES'
          : 'No se pudo copiar automáticamente; usa Ctrl+C'
      );
    });

    btnCopyMarkers.addEventListener('click', async () => {
      const ok = await copyRichHtml(lastResult.markersHtml, lastResult.plainText);
      showToast(
        ok
          ? 'V1 copiada (Marcadores WoltLab + Centrado) — pega con Ctrl+V en el foro'
          : 'No se pudo copiar el formato enriquecido en este navegador'
      );
    });

    btnCopyUnicodePlain.addEventListener('click', async () => {
      const ok = await copyPlainText(lastResult.unicodePlain);
      showToast(
        ok
          ? 'V2 (Texto plano con iconos Unicode) copiada al portapapeles'
          : 'No se pudo copiar automáticamente'
      );
    });

    btnCopyUnicodeRich.addEventListener('click', async () => {
      const ok = await copyRichHtml(lastResult.unicodeHtml, lastResult.unicodePlain);
      showToast(
        ok
          ? 'V2 copiada (Iconos Unicode + Negritas + Centrado) — pega con Ctrl+V en el foro'
          : 'No se pudo copiar el formato enriquecido'
      );
    });

    btnCopyPng.addEventListener('click', async () => {
      renderBattleToCanvas(elCanvas, lastResult.blocks, lastResult.isCentered);
      const ok = await copyCanvasAsPng(elCanvas);
      showToast(
        ok
          ? 'V3 Imagen PNG copiada — pégala con Ctrl+V directo en el editor del foro'
          : 'Tu navegador bloqueó copiar imagen directa; usa "Descargar .PNG"'
      );
    });

    btnDownloadPng.addEventListener('click', async () => {
      renderBattleToCanvas(elCanvas, lastResult.blocks, lastResult.isCentered);
      const slug = (lastResult.threadTitle || 'batalla-ogame-es')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
      const ok = await downloadCanvasAsPng(elCanvas, `${slug || 'batalla-ogame-es'}.png`);
      showToast(ok ? 'Imagen PNG HD descargada' : 'No se pudo generar el archivo PNG');
    });

    // Re-render canvas once web fonts finish loading so Canvas text metrics are crisp
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (activeTab === 'image' && lastResult.blocks.length > 0) {
          renderBattleToCanvas(elCanvas, lastResult.blocks, lastResult.isCentered);
        }
      });
    }

    // Initialize with sample report
    elInput.value = SAMPLE_REPORT;
    refreshConversion();
  });
})();
