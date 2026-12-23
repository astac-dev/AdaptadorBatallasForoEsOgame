# Adaptador de Batallas OGotcha → Foro OGame ES (`WoltLab Suite™ 6.2.10`)

Herramienta web ligera en **HTML, CSS y JavaScript puro** (sin dependencias ni servidores intermedios) para adaptar reportes de batalla generados por **OGotcha (v5.x)** al nuevo foro oficial de **OGame ES** actualizado a **WoltLab Suite™ 6.2.10** (CKEditor 5).

## 🌐 Uso directo desde el navegador

Una vez publicado en GitHub Pages, cualquier jugador puede abrir la herramienta directamente desde su navegador:

👉 **[https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/](https://astac-dev.github.io/AdaptadorBatallasForoEsOgame/)**

También puedes descargar el repositorio y abrir `index.html` con doble clic en cualquier navegador moderno (funciona 100 % offline).

---

## ✨ ¿Por qué es necesario este adaptador?

Con la migración del foro de OGame ES a **WoltLab Suite™ 6.2.10**, el nuevo editor visual (**CKEditor 5**) dejó de interpretar bloques crudos de BBCode antiguo (`[align=center]`, `[color=#ff0000]`, `[size=16]`, etc.) al pegarlos como texto, dejando etiquetas rotas y haciendo ilegibles las batallas de OGotcha.

Esta herramienta resuelve el problema al instante ofreciendo:

1. **Texto Limpio para Foro (`Copiar texto limpio`)**:
   - Elimina de forma segura todas las etiquetas BBCode (`[align]`, `[color]`, `[size]`, `[b]`, `[i]`, `[url]`, incluso cuando el traductor del navegador las altera como `[alinear='centro']`).
   - **Respeta intactos** los corchetes reales de las alianzas (ej. `Engineer Osiris [[i]MAF[/i]]` → `Engineer Osiris [MAF]`) y coordenadas.
   - Permite elegir entre **espaciado amplio** (línea en blanco entre filas), **por bloques** o **compacto**.
2. **Pegado Visual con Colores (`Copiar con colores`)**:
   - Copia el reporte en formato **HTML enriquecido (`text/html`)** en el portapapeles para pegarlo directamente (`Ctrl + V`) en el editor visual de WoltLab Suite 6.2 conservando centrado, negritas, cursivas y colores sin mostrar ninguna etiqueta BBCode.
3. **Generador automático del título reglamentario `[TOT]`**:
   - Calcula automáticamente las pérdidas totales y genera el asunto oficial exigido en las secciones de Batallas de OGame ES:
     `[TOT: 384.000] Espacio infinito vs. Engineer Osiris [MAF] (A: 384.000, D: 0)` (compatible con batallas individuales y SAC).
4. **Opciones adicionales para jugadores**:
   - **Quitar firma de OGotcha** (`Monitorizado por OGotcha...`).
   - **Traducir líneas en inglés** que OGotcha 5.1.0 deja sin localizar al español (`At these space coordinates now float...`, `The defender gain a wreckage field of...`, `Debris harvested by...`).
   - **Ocultar nick del Atacante y/o Defensor** con un clic.

---

## 📁 Estructura del proyecto

```text
AdaptadorBatallasForoEsOgame/
├── index.html   # Interfaz semántica y accesible en español
├── styles.css   # Sistema de diseño Vanilla CSS responsivo
├── app.js       # Motor de tokenización BBCode, conversión y portapapeles
└── README.md    # Documentación del proyecto
```
