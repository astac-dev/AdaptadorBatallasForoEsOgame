# Adaptador de Batallas OGotcha → Foro OGame ES (`WoltLab Suite™ 6.2.10`)

Herramienta web ligera en **HTML, CSS y JavaScript puro** (sin dependencias ni servidores intermedios) para adaptar reportes de batalla generados por **OGotcha (v5.x)** al nuevo foro oficial de **OGame ES** actualizado a **WoltLab Suite™ 6.2.10** (CKEditor 5).

## 🌐 Uso directo desde el navegador

👉 **[https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/](https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/)**

---

## ✨ Versiones de exportación incluidas

Como WoltLab Suite 6.2 desactiva por servidor los colores libres de fuente (`FontColor`) y el HTML crudo (`HtmlEmbed`) para proteger la legibilidad entre temas claro y oscuro, el adaptador ofrece **4 modos de salida** listos para pegar en el foro:

1. **Texto limpio (Base 100 % compatible)**
   - Elimina todas las etiquetas BBCode rotas (`[align]`, `[color]`, `[size]`, `[b]`, `[i]`, `[url]`) respetando intactos los corchetes reales de alianza como `Engineer Osiris [MAF]`.
2. **V1 · Marcadores nativos de WoltLab 6.2 (`<mark class="marker-*">`)**
   - Convierte los colores de OGotcha en los 4 resaltadores oficiales permitidos por el filtro del servidor de WoltLab 6.2 (`marker-error` rojo, `marker-success` verde, `marker-warning` ámbar y `marker-info` azul) junto con centrado nativo `<p class="text-center">`, negritas y cursivas.
3. **V2 · Iconos Unicode + Negritas y Centrado (`🔴` `🟢` `🟠` `🔵`)**
   - Sustituye los colores bloqueados por indicadores visuales semánticos en Unicode (`🔴 Atacante`, `🟢 Defensor`, `🟠`/`🔵` flotas, `💥 ¡Destruido!`, `🏆`, `📊`) combinados con centrado `text-center` y negritas (o en texto plano puro).
4. **V3 · Imagen PNG HD (Colores originales de OGotcha)**
   - Dibuja el reporte completo en un `<canvas>` Retina 2x con fondo espacial oscuro y todos los colores originales exactos de OGotcha (`#ff0000`, `#fc850c`, `#008000`, `#1c84be`, `#3183e7`), listo para **copiar la imagen al portapapeles (`Ctrl + V`)** o **descargar el archivo `.png`**.

Además incluye:
- **Generador automático de título `[TOT]`**: `[TOT: 384.000] Espacio infinito vs. Engineer Osiris [MAF] (A: 384.000, D: 0)`.
- **Opciones rápidas**: espaciado configurable, quitar firma de OGotcha, traducir líneas que OGotcha 5.1.0 deja en inglés y ocultar nick de atacante o defensor.
