---
name: Consejo DCC
description: Acta de escrutinio para discutir, votar y resolver los temas del Consejo Departamental del DCC.
colors:
  paper: "#f6f6f2"
  surface: "#fbfbf8"
  sunken: "#ecece5"
  ink: "#17181c"
  ink-2: "#4f5158"
  ink-3: "#686a71"
  rule: "#d3d3cb"
  rail: "#55307f"
  rail-ink: "#f6f1fb"
  rail-muted: "#cfc2e2"
  rail-line: "rgba(255,255,255,0.16)"
  stamp: "#55307f"
  stamp-tint: "#ebe4f3"
  pen: "#2340c8"
  pen-hover: "#1b33a3"
  pen-tint: "#e7ebfb"
  vote-fav: "#1d7a4f"
  vote-con: "#b3301d"
  vote-dat: "#8f5f00"
  vote-fav-tint: "#e2f0e8"
  vote-con-tint: "#f6e3df"
  vote-dat-tint: "#f4ead6"
typography:
  display:
    fontFamily: "Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  headline-sm:
    fontFamily: "Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: "Escrutinio Cifras, Atkinson Hyperlegible Next, Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Escrutinio Cifras, Atkinson Hyperlegible Next, Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "Escrutinio Cifras, Atkinson Hyperlegible Next, Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Escrutinio Cifras, Atkinson Hyperlegible Next, Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  button:
    fontFamily: "Escrutinio Cifras, Atkinson Hyperlegible Next, Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    letterSpacing: "0"
  figure:
    fontFamily: "Archivo Narrow, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  none: "0px"
  tag: "2px"
  sm: "3px"
  md: "4px"
spacing:
  unit: "8px"
  row-y: "16px"
  page-x-mobile: "16px"
  page-x-tablet: "24px"
  page-x-desktop: "40px"
  tab-gap: "28px"
  rail: "232px"
  content-max: "1360px"
components:
  button-primary:
    backgroundColor: "{colors.pen}"
    textColor: "#ffffff"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.pen-hover}"
    textColor: "#ffffff"
  button-outlined:
    backgroundColor: "transparent"
    textColor: "{colors.pen}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  button-outlined-hover:
    backgroundColor: "{colors.pen-tint}"
    textColor: "{colors.pen}"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.pen}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
  status-tag:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    padding: "4px 7px"
  new-seal:
    backgroundColor: "{colors.stamp-tint}"
    textColor: "{colors.stamp}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    padding: "2px 5px"
  casilla-sm:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.figure}"
    rounded: "{rounded.none}"
    width: "22px"
    height: "28px"
  casilla-md:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: "30px"
    height: "40px"
  casilla-lg:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: "56px"
    height: "74px"
  rail:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.rail-ink}"
    width: "232px"
  rail-item-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.rail}"
    rounded: "{rounded.sm}"
  mobile-bar:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.rail-ink}"
    height: "56px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
  tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "6px 9px"
---

# Design System: Consejo DCC

## Overview

**Creative North Star: "El acta de escrutinio"**

Cada tema se lleva como el formulario de una mesa de votación: campos rotulados en versal estrecha, cifras escritas en casillas, palotes que suman voto a voto y un timbre de goma que cierra lo resuelto. La página es papel claro con tinta casi negra; la estructura se dibuja con filetes de un pixel y filetes de tinta de dos pixeles bajo cada encabezado. El color se reserva para funciones con nombre: violeta de timbre para el riel, los sellos y el foco; azul de lápiz pasta para lo que se presiona y para la marca propia; verde, rojo y ámbar de tinta para A favor, En contra y Más datos.

La densidad es de formulario oficial: columnas fijas, filas con identidad, rótulos sobre cada campo. Lo nuevo lleva un sello violeta hasta que la persona lo ve. El movimiento se limita al trazo: el palote propio se dibuja al votar y, en modo sala, los votos recién llegados se trazan en vivo. El modo oscuro aplica el mismo sistema sobre papel de calco oscuro, con tintas aclaradas.

El sistema rechaza el panel SaaS: tarjetas de métricas, chips de colores, botón flotante y sombras de profundidad sobre superficies en reposo.

**Key Characteristics:**
- Papel y tinta con tres acentos funcionales, sin color decorativo.
- Filetes de 1px entre filas; filete de tinta de 2px bajo títulos de página y de sección.
- Toda cifra que cuenta va en casilla con borde de tinta, en Archivo Narrow tabular.
- Palotes agrupados de a cinco como firma del mundo, en tres escalas.
- Esquinas de 3px; casillas y conteos en ángulo recto.
- Un solo color de foco: violeta de timbre.

## Colors

Papel cálido y tinta fría, con un violeta institucional, un azul de bolígrafo y tres tintas de voto.

### Primary
- **Azul pasta** (pen): acción. Botones contenidos, contornos y de texto, enlaces, cursor de texto, borde de campo enfocado y el palote propio. Ningún otro elemento usa azul. En oscuro el texto toma #9cadff y el relleno de botón #3d58e0 (hover #4d68ee).
- **Azul pasta hondo** (pen-hover): hover del botón contenido.
- **Velo de pasta** (pen-tint): fondo hover de botones de contorno y de texto, zona de arrastre de adjuntos, alerta informativa.

### Secondary
- **Violeta de timbre** (stamp / rail): riel de navegación y barra superior móvil, timbres, sello "nuevo", indicador de pestaña, anillo de foco, casillas de puntos discutidos, interruptor activo, rótulo de cargo junto al autor, estado de sesión "En curso". En oscuro el riel baja a #22163a y el timbre sube a #bda1e6.
- **Velo de timbre** (stamp-tint): fondo del sello "nuevo", de la franja "Ver como" y de la selección de texto.
- **Tinta de riel** (rail-ink), **rail-muted** y **rail-line**: texto, texto secundario y filetes sobre el riel; el ítem activo del riel toma el papel como fondo.

### Tertiary
- **Verde de tinta** (vote-fav): A favor; estado Aprobado; sesión Completada.
- **Rojo de tinta** (vote-con): En contra; estado Rechazado; errores.
- **Ámbar de tinta** (vote-dat): Más datos; estado Pendiente de aprobación; timbre "Inhabilitado"; avisos. Se oscureció a #8f5f00 para superar 4.5:1 sobre papel. En oscuro: #62c696, #f28b77 y #e3b350.
- Cada tinta tiene un velo (vote-*-tint) que solo aparece como fondo de alerta.

### Neutral
- **Papel** (paper): fondo de página. En oscuro, papel de calco #121317.
- **Hoja** (surface): campos, casillas, tarjetas y diálogos, un tono sobre el papel.
- **Hundido** (sunken): hover de filas, esqueletos de carga.
- **Tinta** (ink): texto principal, filetes de encabezado, bordes de casilla, tooltip.
- **Tinta 2** (ink-2): texto secundario, pestañas inactivas, estado "En discusión".
- **Tinta 3** (ink-3): rótulos de campo, encabezados de tabla, bordes en hover, estado "Cerrado".
- **Filete** (rule): divisores de fila, bordes de campo y de tarjeta.

### Named Rules
**The Pen Acts Rule.** El azul pasta marca solo lo que se puede presionar y la marca propia de la persona (su palote). Un elemento azul que no responde al clic es un error.

**The Vote Ink Rule.** Verde, rojo y ámbar significan voto o desenlace. No se usan para decorar, para categorías ni para estados ajenos al ciclo del tema.

**The One Focus Rule.** El foco de teclado es siempre un contorno violeta de timbre de 2px con 2px de separación (sobre el riel, en tinta de riel). Ningún otro color señala "aquí".

## Typography

**Display Font:** Archivo Narrow 700 (con Arial Narrow)
**Body Font:** Atkinson Hyperlegible Next 400/700 e itálica 400 (con system-ui)
**Label Font:** Archivo Narrow 600, versal espaciada
**Cifras:** "Escrutinio Cifras", Archivo Narrow restringida a U+0030-0039 y primera en la pila de texto

**Character:** La estrecha impresa de los formularios para títulos, rótulos y cifras; una humanista de alta legibilidad para leer antecedentes y discusión. Toda cifra de la interfaz sale en Archivo Narrow porque Atkinson Hyperlegible Next solo trae el cero barrado.

### Hierarchy
- **Display** (700, 4.5rem; 2.75rem en móvil; 0.98): nombre de la aplicación en el panel violeta de acceso.
- **Headline** (700, 2.25rem; 1.75rem bajo 600px; 1.08): H1 de página, sobre filete de tinta. En modo sala el título del tema crece con el viewport.
- **Headline sm** (700, 1.5rem, 1.15): títulos de sección (Antecedentes, Avances, Discusión, Escrutinio, Próxima sesión). Títulos de diálogo en Archivo Narrow 700 a 1.375rem.
- **Title** (Atkinson 700, 1.125rem, 1.3): títulos de fila y subtítulos; nombre de tema en la tabla a 1rem 700.
- **Body** (400, 1rem, 1.55): antecedentes, comentarios, avances; medida máxima de 72ch.
- **Body sm** (400, 0.9375rem, 1.5) y **Caption** (0.8125rem, 1.4): metadatos, autor, fecha, ayudas.
- **Label** (Archivo Narrow 600, 0.75rem, 0.08em, versal): rótulos de campo, encabezados de tabla, etiquetas de voto, estados, fechas de comentario.
- **Figure** (Archivo Narrow 700, tabular): cifras en casillas; 0.9375rem, 1.5rem o 3rem según la casilla.

### Named Rules
**The Printed Label Rule.** Todo rótulo que nombra un campo, una columna o un estado va en Archivo Narrow versal con 0.08em de espaciado. Atkinson queda para lo que se lee como texto.

**The Digits Face Rule.** Ninguna cifra se compone en Atkinson. La cara "Escrutinio Cifras" va primera en la pila del cuerpo y las tablas usan `tabular-nums`.

## Layout

En escritorio (desde 900px) un riel violeta fijo de 232px a la izquierda y el contenido a la derecha con márgenes de 40px y ancho máximo de 1360px. Bajo 900px el riel pasa a una barra superior violeta de 56px que abre un cajón. Márgenes de contenido: 16px en móvil, 24px en tableta.

La lista de temas es una tabla-formulario de columnas fijas: asa de arrastre, orden en casillas, tema con autor y fecha, palotes A/C/D, emitidos en casilla y tu voto. Junto a ella, una columna de próxima sesión. La página de tema usa texto a 72ch a la izquierda y el panel de escrutinio a la derecha; en móvil se apilan. El modo sala ocupa toda la pantalla con barra violeta, tema a la izquierda y escrutinio monumental a la derecha, con tamaños en vh y clamp.

Ritmo sobre base de 8px: filas de 16px de alto interno, 24 a 32px entre bloques, 28px entre pestañas.

## Elevation & Depth

Plano por defecto. La profundidad se expresa con tono (papel, hoja, hundido) y con filetes, nunca con sombras sobre superficies en reposo. Las sombras existen solo en capas que flotan sobre la página.

### Shadow Vocabulary
- **Diálogo** (`box-shadow: 0 18px 48px rgba(10,10,20,0.22)`): diálogos modales, con filete de 1px.
- **Flotante** (`box-shadow: 0 10px 30px rgba(10,10,20,0.16)`): menús y popovers (notificaciones), con filete de 1px.

### Named Rules
**The Flat Paper Rule.** Tarjetas, botones, filas y paneles no llevan sombra. Una superficie se separa con un filete o con un cambio de tono.

## Shapes

Esquinas de 3px en botones, campos, avatares, ítems de navegación, chips, tooltips y alertas; 4px en tarjetas y diálogos; 2px en estados y sellos. Casillas, emitidos y conteos van en ángulo recto con borde de tinta, como campos impresos: las casillas contiguas comparten borde. Los avatares son rectángulos de 36 × 44px con borde de tinta 3 e inicial, como una foto de ficha. El interruptor es una casilla rectangular de filete 1.5px que se llena de violeta al activarse. Los timbres son la única forma girada (-2°), con doble filete.

## Components

### Buttons
Directos y planos, sin onda ni elevación.
- **Shape:** esquina de 3px.
- **Primary:** relleno azul pasta, texto blanco Atkinson 700 a 0.9375rem sin versal; padding 8px 16px (small 5px 12px, large 12px 22px).
- **Hover / Focus:** relleno azul hondo; foco con contorno violeta de 2px separado 2px.
- **Outlined:** contorno azul de 1.5px, texto azul, hover con velo de pasta. **Text:** texto azul con el mismo hover.
- **Voto:** tres botones iguales en rejilla; cada uno lleva una barra de 18 × 3px en su tinta de voto; el elegido se rellena de azul pasta.

### Chips
- **Estado (StatusTag):** rótulo versal en el color del estado con filete de 1px en currentColor, esquina de 2px, sin relleno.
- **Sello nuevo (NewSeal):** "1 nuevo" en violeta sobre velo de timbre, filete violeta; se retira cuando la persona abre el tema.
- **Marcas (Flag):** ícono de contorno de 16px y rótulo versal (Solo presencial, Voto provisorio, Conflicto de interés).

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** hoja.
- **Shadow Strategy:** ninguna (ver Elevation & Depth).
- **Border:** filete de 1px.
- **Internal Padding:** 16 a 24px. La mayor parte del contenido usa filas separadas por filetes en lugar de tarjetas.

### Inputs / Fields
- **Style:** fondo hoja, filete de 1px, esquina de 3px, tamaño small por defecto.
- **Focus:** borde azul pasta de 1.5px; rótulo flotante en azul.
- **Hover:** borde tinta 3.
- **Compositor:** campo de comentario con barra inferior separada por filete; al arrastrar un archivo el borde pasa a azul discontinuo sobre velo de pasta.
- **Fechas:** se ingresan y muestran en casillas por dígito (DÍA, MES, HORA), formato 24 h es-CL.

### Navigation
- **Riel:** violeta, 232px, fijo. Arriba la marca en Archivo Narrow 700; ítems en Atkinson 700 tinta de riel; el activo se invierte (fondo papel, texto violeta; en oscuro, texto violeta de timbre) con esquina de 3px; hover con velo blanco al 8% en 120ms. Abajo, notificaciones, idioma, tema y la persona con su cargo en rótulo versal.
- **Pestañas:** Atkinson 700 a 0.9375rem, tinta 2 inactiva y tinta activa, indicador violeta de 3px, conteo en casilla junto al nombre, filete inferior.
- **Móvil:** barra violeta de 56px con la marca y un cajón con el mismo riel.

### Tables
Encabezados en rótulo versal tinta 3 sobre un filete de tinta de 1px; filas divididas por filetes y cifras tabulares. En hover la fila toma el tono hundido y lo extiende 8px a cada lado. El asa de arrastre queda a la izquierda.

### Palotes (Tally)
La firma del sistema. Cada voto es un trazo vertical con variación mínima y determinista; el quinto cruza en diagonal a los cuatro anteriores. Tres escalas: sm (14px, lista de temas), md (24px, panel de voto) y xl (140px, modo sala). El trazo propio se dibuja en azul pasta y, al votar, se traza en 520ms con `cubic-bezier(0.16, 1, 0.3, 1)`; con movimiento reducido aparece completo. Cero votos se marca con un filete discontinuo. El tablero ordena A favor, En contra y Más datos, cada fila con rótulo en su tinta, palotes y total en casilla, y debajo los nombres.

### Casillas y emitidos
Cifras en casillas de tinta (22 × 28, 30 × 40 o 56 × 74px) para el orden de los temas, totales, fechas y el número de punto en sala. "Emitidos" muestra "10 de 13" en una casilla de filete 1.5px. Los conteos de pestañas y secciones usan una casilla de 1px en currentColor.

### Timbre (Stamp)
Versal Archivo Narrow 700 con 0.14em, doble filete (borde y contorno separado), girado -2°, en el color del desenlace. Cierra lo resuelto (Aprobado, Rechazado) y marca la inhabilidad.

## Do's and Don'ts

### Do:
- **Do** poner toda cifra que cuente (orden, totales, emitidos, fechas) en casillas de borde tinta y Archivo Narrow tabular.
- **Do** agrupar los votos en palotes de a cinco y trazar en azul pasta el palote propio.
- **Do** cerrar cada encabezado de página y de sección con un filete de tinta de 2px y separar filas con filetes de 1px.
- **Do** rotular campos, columnas y estados en Archivo Narrow 600 versal a 0.75rem con 0.08em.
- **Do** marcar lo nuevo con el sello violeta hasta que la persona lo vea.
- **Do** usar los tokens por variable CSS (`esc("…")`) para que claro y oscuro cambien sin código adicional.

### Don't:
- **Don't** usar azul pasta en elementos que no se presionan.
- **Don't** usar verde, rojo o ámbar fuera de votos, desenlaces y avisos.
- **Don't** construir tarjetas de métricas, chips de colores rellenos ni botones flotantes.
- **Don't** dar sombra a superficies en reposo; la sombra pertenece a diálogos, menús y popovers.
- **Don't** componer cifras en Atkinson Hyperlegible Next ni quitar "Escrutinio Cifras" de la pila del cuerpo.
- **Don't** redondear casillas, emitidos ni conteos.
- **Don't** usar un segundo color de foco.
