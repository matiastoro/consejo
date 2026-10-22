---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: ["src/components/DashboardLayout.tsx","src/lib/theme.ts"]
---

# Consejo DCC: interfaz completa (rediseño)

## Scope and mode

Toda la aplicación: acceso, Inicio, Temas, Tema, Sesiones, Sesión, modo sala (nuevo), Administración y sus diálogos. Modo **Operate**. Rediseño: se conserva la verdad del producto, el contenido y las funciones; el aspecto anterior (tarjetas MUI, chips de colores, botón flotante, tres temas de color) es evidencia y anti-referencia.

## Audience, job, constraints

- Consejeros votan y comentan desde el escritorio o el celular; dirección prepara, registra y cierra; en sala se proyecta la sesión.
- Modos claro y oscuro (sigue el sistema, se puede cambiar); se retira "cozy".
- Modo sala dedicado: pantalla completa, tipografía grande, avance tema por tema.
- Evitar la estética de startup SaaS.
- MUI 9 sigue siendo la base de componentes; navegación y controles son los estándar de la web.

## Direction contract

THESIS: Cada tema se lleva como un acta de escrutinio: campos rotulados, conteos en casillas, palotes que suman voto a voto y un timbre que cierra lo resuelto. Rechaza el panel SaaS de tarjetas de métricas, chips de colores y botón flotante.

OWN-WORLD: Papel #f6f6f2 y tinta #17181c; riel y timbres en violeta de timbre #55307f; azul pasta #2340c8 solo en acciones y en tu propia marca; verde, rojo y ámbar de tinta solo para A favor, En contra y Más datos. Filetes de un pixel, esquinas de 3px, casillas con borde de tinta para cifras y fechas. Rótulos de campo en Archivo Narrow versal; texto en Atkinson Hyperlegible; cifras tabulares. Oscuro: el mismo sistema sobre papel de calco oscuro. Lo nuevo lleva sello violeta hasta que lo ves; un solo color de foco marca el aquí.

STORY: El consejero ve qué le falta votar, cuánto se ha votado y qué hay nuevo, y vota en dos toques. La dirección ordena la tabla, registra la resolución y genera el acta. En sala, todos leen el tema en curso desde el fondo.

FIRST VIEWPORT: (Temas) riel violeta de 232px con marca y navegación; encabezado con H1, pestañas con conteos y "Proponer tema" en azul pasta; aviso de votos pendientes con filtro; tabla-formulario: orden en casillas, tema con autor y fecha, palotes A/C/D, emitidos en casilla "10 de 13", tu voto o "Votar"; columna derecha: próxima sesión con fecha en casillas, lugar y temas en tabla. Movimiento firma: palotes agrupados de a cinco, en la lista, en el panel de voto y monumentales en modo sala; el palote propio se traza al votar.

FORM: Escrutinio, candidato 5 de 7 de la lista ordenada (1 Hemiciclo, 2 Paper académico, 3 Metro de Santiago, 4 Tablero de votación del Congreso, 5 Acta de escrutinio, 6 Libro de actas, 7 Pizarrón). seed:8524fa62c4a4440a. Raises: lo nuevo marcado hasta verlo (pase de abordar); un color de foco (atlas estelar); economía de tres valores y filetes de un pixel (riel central); acción solo en azul pasta (app de consumo); columnas fijas y filas con identidad al reordenar (tablero de paletas).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

Votar traza tu palote en azul pasta dentro de la fila de tu opción. En modo sala, el tema en curso ocupa la pantalla con sus palotes a escala de sala.

## Unresolved

- Los temas no tienen número propio; la casilla muestra el orden de discusión (prioridad o punto de la tabla), no un folio.
