# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Miembros del Consejo Departamental del Departamento de Ciencias de la Computación (DCC), Universidad de Chile.

- **Con voto:** director(a), subdirector(a), jefe(a) docente y consejeros. Proponen temas, comentan, registran avances y votan.
- **Invitados:** participan en la discusión sin derecho a voto.
- **Dirección:** el director(a) aprueba propuestas, prioriza el orden de los temas, registra la resolución de los temas presenciales, reinicia votaciones y genera el acta.
- **Administración** (`isAdmin`): gestiona usuarios y periodos de membresía, ve todos los temas y puede usar "Ver como" otro usuario con sus mismos permisos.

Cuatro situaciones de uso, todas frecuentes (confirmado):

1. **Escritorio, entre sesiones:** leer antecedentes, comentar y votar en los días previos al consejo.
2. **Sala, proyectada:** la página de la sesión se muestra en pantalla durante el consejo presencial para recorrer los temas.
3. **Celular, de paso:** llegar desde un aviso de correo y votar o comentar entre clases o reuniones.
4. **Dirección prepara y cierra:** ordenar y aprobar temas antes de la sesión; registrar resoluciones y generar el acta después.

## Product Purpose

Discutir y votar los temas del consejo en un solo lugar, antes y durante cada sesión, y dejar registro oficial de lo resuelto.

Éxito (confirmado, sin orden de prioridad):

1. **Registro oficial confiable.** El acta se genera desde los datos (asistencia, temas tratados, votos, resoluciones, anexos) sin redacción manual, y cada decisión queda trazable.
2. **Salir del correo.** Cada tema concentra antecedentes, discusión, avances, adjuntos y votos; el correo solo avisa y enlaza al tema.

Acortar la duración de las sesiones no figura como meta declarada.

## Positioning

La plataforma modela la composición del consejo en el tiempo (periodos de membresía por cargo) y sus reglas de trabajo. De ese modelo deriva quién ve cada tema, quién vota, quién queda inhabilitado por conflicto de interés y el contenido del acta en formato oficial. Un foro, una encuesta o una lista de correo carecen de ese modelo.

## Operating Context

- **Ciclo de un tema:** propuesta → aprobación de dirección (los temas del director se aprueban solos) → discusión y voto en línea → tratamiento en sesión → resolución Aprobado o Rechazado → acta.
- **Votos:** A favor, En contra, Solicitar más datos. Algunos temas piden un voto provisorio previo al voto final, para decidir si se sigue discutiendo. Los temas "Solo presencial" no se votan en línea; dirección registra la resolución a mano.
- **Sesiones:** se agendan con fecha, llevan asistencia y una lista de temas que se marcan como discutidos. Un tema no aparece de forma retroactiva en sesiones pasadas.
- **Acta:** exportable a PDF con formato oficial (anexos, asistencia, siglas D, SD y JD; consejeros e invitados sin sigla) o a Markdown. Incluye un resumen generado con el LLM de la institución.
- **Avisos:** correo vía Postfix local con enlace directo al tema (comentarios y voto provisorio), dirigido a la lista del consejo; además, notificaciones dentro de la app.
- **Acceso:** solo U-Pasaporte / VTI. Lista blanca de usuarios precargados (por RUT o correo); los intentos rechazados quedan registrados. Alias y foto de cada persona vienen de Ucampus / Mufasa.

## Capabilities and Constraints

- **Cargos por periodo:** DIRECTOR, SUBDIRECTOR, JEFE_DOCENTE, CONSEJERO e INVITADO existen solo mientras haya un periodo de membresía vigente. La base de toda persona es PROFESOR.
- **Visibilidad:** una persona ve un tema si este se creó dentro de uno de sus periodos, o si es su autora. Los temas pendientes de aprobación los ven su autor y la dirección vigente. Administración ve todo.
- **Conflicto de interés:** dirección o administración puede inhabilitar a miembros en un tema. La persona inhabilitada ve solo título y descripción; discusión, votos, avances y adjuntos quedan fuera de su alcance.
- **Adjuntos:** en temas, comentarios y avances. Se sirven solo por un endpoint autenticado que aplica las reglas de visibilidad e inhabilidad.
- **Edición:** se puede cambiar la redacción de un tema (con historial), reiniciar su discusión y votación (dirección o admin) y eliminarlo. El orden de los temas se ajusta arrastrando.
- **Corrector ortográfico con IA** en comentarios y avances, con opción de revertir. Usa el LLM institucional; sin endpoint configurado, la función no está disponible.
- **Idioma:** español por defecto; inglés disponible con cobertura parcial (hay textos de interfaz fuera del sistema de traducción).
- **Terminología de la interfaz:** Tema, Sesión, Avances, Voto provisorio, Solo presencial, Conflicto de interés, Acta, Ver como.

## Brand Commitments

- **Nombre:** "Consejo DCC". Encabezado de acceso: "Consejo Departamental", con el subtítulo "Departamento de Ciencias de la Computación".
- **Identidad gráfica:** sin logo ni normas gráficas obligatorias del DCC ni de la Universidad (confirmado).
- **Voz observada en la interfaz actual:** español neutro con tuteo ("Ya votaste", "Escribe un comentario..."). No se ha fijado una guía de voz.

## Evidence on Hand

- `acta_consejo_dcc_2026-03-02.pdf`: acta real del consejo; referencia del formato oficial.
- `consejo.dump.sql`: volcado de la base con datos reales del consejo. Contenido confidencial; no usarlo como texto de ejemplo en material visible.
- No existen testimonios, métricas de uso ni logo. Ningún trabajo futuro debe inventarlos.

## Product Principles

1. **El registro manda.** Votos, resoluciones, cambios de redacción y reinicios quedan trazables y alimentan el acta oficial.
2. **Un tema, un lugar.** Antecedentes, discusión, avances, adjuntos y votos viven en la página del tema; el correo solo avisa y enlaza.
3. **El reglamento define el acceso.** Lo que cada persona ve y hace se deriva de su cargo vigente y sus inhabilidades; la interfaz muestra solo lo que el servidor entrega.
4. **Estado legible de inmediato.** En cada tema se ve su etapa, si falta mi voto, cuántas personas votaron y qué hay nuevo en la discusión.
5. **Tres contextos de igual peso.** Escritorio, sala proyectada y celular son usos frecuentes; ninguno queda como caso secundario.
