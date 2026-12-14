# Status · Área de Innovación y Desarrollo (Lilipink)

Página pública de trazabilidad de proyectos del área, conectada en vivo a la hoja de Google Sheets del equipo.

- **Página:** https://orysacorporativo-dotcom.github.io/status-area-innovacion-y-desarrollo/
- **Repositorio:** `orysacorporativo-dotcom/status-area-innovacion-y-desarrollo` (rama `main`, GitHub Pages desde la raíz, HTTPS obligatorio)
- **Hoja fuente:** «Gant Actividades_Pendientes_area I+D» (dueño: Edwin Alonso Cadena Guiza)
`https://docs.google.com/spreadsheets/d/1bgDADj4DWB9w4CXPYQcU7D0maxnkGW_BfZPSpelgkTU/edit`
- **Conexión en vivo (Apps Script, aplicación web publicada por Edwin):**
- **Contraseña de la página (14 dic 2026):** se pide al entrar y queda recordada en ese navegador (la tiene Nicolás; no se escribe aquí porque el repositorio es público). Para cambiarla hay que volver a cifrar el enlace /exec (objeto `ENC` en index.html).
- **Fechas en la tabla (14 dic 2026):** una sola vez y en este orden: Inicio · Fin · Fecha meta · Diferencia (Fin − Fecha meta). La página reconoce también las columnas «Inicio» y «Fin» de TAREAS BYVI ESPECIFICAS; «FECHA META anterior» no se muestra.

(El enlace /exec ya no se publica aquí: va cifrado dentro de index.html con la contraseña de la página. Edwin lo tiene en el Apps Script → Implementar → Administrar implementaciones.)

## LEER PRIMERO · Rediseño «Trabajo abierto» (14 dic 2026)

- **Portada nueva (`index.html`)**: solo tareas Pendiente / En proceso (las «Demora…» salen con alerta En espera; terminadas, «No aplica» y filas sin Estado no salen). Filtros Todos · Nicolás · Edwin · Equipo · BYVI; indicadores clicables Atrasadas · En riesgo · En espera · Sin fecha meta; **Puntos de dolor** agrupados por «Motivo del atraso» (barras clicables); lista de 5 columnas; ficha con Responsable · Motivo · Quién causó el retraso · Siguiente paso. Misma conexión y contraseña.
- **Página anterior completa** (proyectos, terminadas, vistas por persona): `historico/index.html` → `/historico/`. Enlace «Histórico completo» arriba a la derecha.
- **Hoja**: pestaña nueva **LISTAS PANEL** (A = motivos, B = personas o áreas; se edita a mano). Columnas nuevas al final de las pestañas de datos: «Motivo del atraso», «Quién causó el retraso», «Siguiente paso depende de», con desplegable desde LISTAS PANEL. Las crea `crearListasPanel()` en el archivo **Listas.gs** del Apps Script (se puede volver a correr: no repite nada; por la lentitud de la hoja hace ~1 pestaña por corrida).
- La página nunca deduce el motivo ni quién causó el retraso: si están vacíos muestra «Sin motivo registrado» / «Persona o área sin registrar». El motivo también se toma del Estado cuando es una demora («Demora por prioridades»).
- Rama `demo-rediseno` (carpeta `demo/`) = la versión de prueba previa; ya no hace falta.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Toda la página (HTML + CSS + JS en un solo archivo). La constante `ENDPOINT` apunta al Apps Script. |
| `Panel.gs` | Copia del archivo **Panel.gs** que vive dentro del Apps Script de la hoja (Extensiones → Apps Script). Es solo respaldo: el que corre es el de la hoja. |
| `README.md` | Este documento: estado del proyecto y cómo continuar. |

No hay que instalar nada: todo se edita en GitHub (Add file → Upload files) y en el editor de Apps Script desde el navegador.

## Cómo funciona

1. La página llama al `/exec` del Apps Script.
2. `doGet()` en `Panel.gs` lee estas siete pestañas en una solicitud mediante `Sheets.Spreadsheets.Values.batchGet` y devuelve sus valores formateados en JSON.

TAREAS BYVI ESPECIFICAS · PROYECTOS MOBILIARIO · RENDERS NAC · RENDERS INT · MANUALES · PROTOTIPOS 2026 · PROYECTOS / MANTENIMIENTO WHOLESALE.
**SEGUIMIENTO CHINA queda fuera a propósito.** Los costos sí se muestran (decisión del usuario).
3. La página encuentra la fila de encabezados de cada pestaña buscando la celda «Estado» y ubica las columnas por nombre (no por posición).
4. La página consulta la hoja al abrirse, cada cinco minutos con la pestaña visible y al pulsar «Actualizar datos». Si la consulta falla, muestra la última lectura disponible y su hora.

El proyecto tiene habilitado el servicio avanzado **Google Sheets API v4** con el identificador `Sheets`. La implementación web existente usa la versión 2, publicada el 2 de diciembre de 2026. Desde el editor, `comprobarLecturaPanel()` comprueba la lectura y registra el tiempo y la cantidad de filas de cada pestaña.

Cuando cambie `doGet()`, el propietario puede publicar el cambio en **Implementar → Gestionar implementaciones → Editar → Nueva versión → Implementar**. Editar la implementación existente conserva el URL que usa GitHub Pages.

## Página y hoja alineadas (dic 2026)

Regla: **lo que está en la hoja sale en la página, con el mismo nombre de columna.**
- La tabla de cada proyecto muestra primero las columnas de seguimiento y después **todas las demás columnas de esa pestaña** (País, Entregables, Prototipado, En qué consiste, Quién participa, Reprogramaciones, Alerta…). Una columna vacía en todo el proyecto no se muestra.
- La ficha de cada tarea muestra todas las columnas con dato de esa fila.
- No se muestran: IMAGEN, Eliminar, N.º, columnas sin encabezado y columnas que solo tienen casillas (VERDADERO/FALSO).
- En «Todas las tareas» y «Puntos de dolor» (mezclan pestañas) solo salen las columnas comunes; el resto está en la ficha.
- Lo que la página calcula y la hoja no tiene como columna: estado Atrasada / En riesgo, Diferencia (días) y Criterio de fecha. En la hoja, «Atrasada» se ve con las filas en rojo (formato condicional).

## Columnas de seguimiento en la hoja

| Columna | Qué se escribe | Dónde está |
|---|---|---|
| **Estado** | Pendiente / En proceso / Terminada (u otro texto de la hoja) | ya existía |
| **Descripción del estado** | Texto libre: en qué parte del proceso va (ej. «Render aprobado, falta planimetría»). | Era «Observaciones» / «Comentarios/Notas»: se renombró **en el mismo lugar** y conserva las notas anteriores como punto de partida. |
| **Causa del retraso** | Lista: Equipo / Tercero | al final |
| **Observación retraso** | Texto libre: por qué se corrió la fecha. Se escribe a propósito, no se toma de otras columnas. | al final (antes «Motivo del cambio de fecha») |
| **Fecha plan / Fecha real** | Fechas | al final (en TAREAS BYVI ESPECIFICAS son «Fin original» y «Fin actual (Gantt)») |
| **Código** | siglas + número | **columna A** de cada pestaña (regla desde el 2 dic 2026) |

«Etapa del proceso» se quitó (la cubre Descripción del estado). Fuera de Código (columna A), todo lo nuevo va **al final** de cada tabla porque el Apps Script del Gantt de Edwin (`Código.gs`) usa números de columna fijos.

### Funciones de Panel.gs (editor de Apps Script → elegir función → Ejecutar)
- `ajustarColumnasPanel()` → **una vez** (dic 2026): renombra Observaciones → Descripción del estado y Motivo → Observación retraso, quita Etapa del proceso (solo si está vacía) y agrega columnas que falten.
- `instalarAutomatizacionPanel()` → **una vez**: deja `asignarCodigosPanel()` corriendo sola cada hora y pinta en rojo las filas atrasadas. El activador queda a nombre de quien lo ejecute (necesita permiso de edición).
- `pintarAtrasadasPanel()` → vuelve a aplicar el formato rojo (si se agregan columnas o se cambia el encabezado).
- `agregarColumnasPanel()` / `asignarCodigosPanel()` → se pueden correr a mano cuando se quiera.

### Siglas de código
TL Tienda Lily Beauty · FB Finales Beauty · WC Wholesale / Formato carga Minis tiendas · EW Entregables Wholesale / Formato Minis · FM Formato carga Minis tiendas · CS Cierre de stock en Siberia · TP Traslado de la pantalla · SC Stand o Isla comercial · SI Solicitud Internacional · ML Mobiliario · RN Renders nacional · RI Renders internacional · MN Manuales · PT Prototipos 2026 · MW Mantenimiento wholesale.
Planimetría Beauty conserva sus códigos propios (LLPB…, LS…).

## Reglas de estado (en la página y en el rojo de la hoja)

- **Terminada:** Estado contiene finalizado/terminada/entregado.
- **Atrasada (rojo):** no terminada y la fecha plan ya pasó. Muestra «Por qué se retrasa» con la **Observación retraso** (o aviso si falta).
- **En riesgo:** vence en 5 días o menos. **En espera:** demora/cotización/pausa. **En proceso:** proceso/fabricación.
- Fecha plan = «Fecha plan» o «Fin original»; si no hay y la tarea está abierta, se usa «FECHA FIN».
- Fecha real = «Fecha real» o «Fin actual»; si no hay y está terminada, se usa «FECHA FIN».
- En la tabla, si el texto de Estado de la hoja es distinto al estado calculado (ej. «Demora por prioridades» → En espera), se muestra debajo.

## Vistas de la página

- **Portada:** «Tareas y responsables» (botones Equipo, Nicolás, Edwin, Byvi) → resumen del área → siglas → tarjetas por proyecto → tarjeta «Puntos de dolor».
- **Persona** (`#/r/nicolas`, `#/r/edwin`, `#/r/byvi`, `#/r/equipo`): tareas del mes (selector de mes, por defecto el actual), las 6 más cercanas a vencer como barras, resto del mes, y sus proyectos con un tono del color de la persona. Cada tarea muestra su Estado y debajo la Descripción del estado.
- **Proyecto** (`#/p/<proyecto>` o `#/p/<proyecto>/<persona>`): anillo de avance, indicadores, estado de tareas, filtros (responsable, búsqueda, chips por estado y causa) y tabla completa a todo el ancho con todas las columnas de la hoja.
- **Todas las tareas** (`#/todas`) y **Puntos de dolor** (`#/dolor`).

Estética: blanco/gris claro estilo Apple, tipografía del sistema, acento rosado Lilipink, estados con círculos de color suave.
Colores pastel por persona (botones, avatar, panel y tarjetas de sus proyectos en tono muy tenue): Equipo menta #8FD3B6 · Nicolás naranja #F7BE8F · Edwin azul #9CC3F0 · Byvi lila #C3A8F0.

## Pendientes

- **Datos que solo el equipo puede poner** (a 1 dic 2026 estaban vacíos en todas las pestañas): Causa del retraso, Observación retraso y Descripción del estado (revisar las notas heredadas de Observaciones).
- TAREAS BYVI ESPECIFICAS: «Fin actual (Gantt)» solo tiene 3 de 96 tareas llenas.
- **Hecho 1 dic 2026:** `ajustarColumnasPanel()` (columnas renombradas en las 7 pestañas, Etapa quitada) y `pintarAtrasadasPanel()` (atrasadas en letra roja).
- **Hecho:** el activador de `mantenimientoPanel()` ya corre cada hora (códigos automáticos y, desde el 2 dic 2026, también `ganttCodigosPanel()`).
- Nota técnica: la hoja está en configuración regional español; las fórmulas de formato condicional creadas por script deben ir en español (Y, ESNUMERO, HOY…) y con «;». `pintarAtrasadasPanel()` ya lo traduce solo.
- Avatares de la portada: `img/equipo.jpg`, `img/nicolas.jpg`, `img/edwin.jpg`, `img/byvi.jpg` (recortes 192×192 de la foto del equipo: Nicolás izquierda, Edwin medio, Byvi derecha, Equipo la foto completa). Nicolás y Byvi se ajustaron el 1–2 dic 2026 para que la cara quede centrada en el círculo. Si el navegador muestra una foto vieja: Ctrl + F5.
- El 1 dic 2026 la página tardó ~1 minuto en cargar justo después de los cambios en el script (normalmente son segundos). Si se repite, revisar la velocidad de `doGet()`.

## Registro del 2 dic 2026, 10:25

**Problema abierto: la hoja está saturada.** Desde ~9:15 del 2 dic, `doGet` (la conexión de la página) se corta a los 6 min y la página se queda en «Cargando proyectos…». También fallan `onEdit` (30 s) y cualquier script desde el editor. Antes `doGet` tardaba ~70 s. Causa más probable: cola de recálculos tras muchos movimientos de filas/columnas hechos por script ese día (moveRows de `ordenarTodo`, moveColumns). Restaurar la fórmula original de TAREAS ACTUALES no lo resolvió. **Primer paso al retomar:** revisar Apps Script → Ejecuciones; si `doGet` ya termina en ~1–2 min, seguir. Si no, esperar o revisar con Edwin (historial de versiones). Evitar scripts que muevan muchas filas/columnas; preferir cambios a mano en la hoja.

**Estado actual de la hoja (hecho a mano en la interfaz):**
- **Código en la columna A** de las 7 pestañas de datos. En TAREAS BYVI ESPECIFICAS están **ocultas** «N.º» y «Eliminar».
- **Fechas** (Mobiliario, Manuales, Renders NAC, Renders INT, Prototipos, Wholesale): solo **FECHA INICIO, FECHA FIN y «Fecha meta»** (antes «Fecha plan»), en ese orden. «Fecha real» se eliminó (estaba vacía). En Renders NAC/INT se separó y volvió a combinar el título «Diseño e Innovación» de la fila 1.
- **PROYECTOS / MANTENIMIENTO WHOLESALE:** columna B = **IMAGEN** (fotos que estaban mal en «Descripción del estado»); «Descripción del estado» quedó **vacía** después de «Fecha meta».
- **TAREAS BYVI:** tareas «CÓDIGO · nombre» (fórmula que usa Código de ESPECIFICAS), proyectos «SIGLA · Proyecto N · …», FECHA META de las tareas = «Fin original» si estaba vacía, columna H = **«Observación estado»** (Descripción del estado de ESPECIFICAS) con rojo si la fecha meta ya pasó y no está terminada.
- **TAREAS ACTUALES:** fórmula A5 **liviana** con código: cada bloque antepone `SI(LARGO('Hoja'!A:A);'Hoja'!A:A&" · ";"")&` al título; proyectos «ML · Proyecto 1 · …». La columna G «Observación estado» está **vacía** (se quitó de la fórmula por peso). Fórmula original respaldada en la pestaña `_respaldo_panel` (A2; ahora visible, se puede volver a ocultar).
- **Orden:** el usuario quiere **por fecha de inicio, la más reciente arriba; sin fecha abajo** (NO por estado). Código.gs `ordenarBloque_` ya volvió a eso, pero varias pestañas siguen con el orden por estado de antes → correr `ordenarTodo` cuando la hoja responda (puede necesitar 2 corridas por el límite de 6 min).

**Código.gs (Edwin) — cambios hechos el 2 dic:** `ORDEN_CFG` → Mobiliario 10, Manuales 3, Renders NAC/INT 8, Prototipos 6, Wholesale 6 (columna FECHA INICIO). `actualizarRendersExtra_`: nombre/tipo en cols 3/4, destino col 7, «Renders extra» en **O2**, rango O–P (`>16`, `<15`); `formulaRendersActuales_` usa O:P. Regex de proyectos acepta sigla delante (`/^(\S+ · )?Proyecto …/`) en `actualizarGruposActuales_` y `cambiarProyectoGantt_`; reglas de color de las barras de proyecto ajustadas igual. Funciones viejas con «ACTIVIDADES GENERALES/ESPECIFICAS» siguen sin uso.

**Panel.gs:** `mantenimientoPanel()` (cada hora) solo corre `asignarCodigosPanel()`. Funciones nuevas: `moverCodigoPrimeroPanel`, `ganttCodigosPanel` (pesada: no ponerla en el activador), `reglasProyectoConSiglaPanel`, `fechasMetaPanel` (ya no hace falta; se hizo a mano), `medirTmp` (temporal, borrar). `agregarColumnasPanel` ahora usa «Fecha meta» y ya no crea «Fecha real». La copia de Panel.gs en este repo está **desactualizada**.

**Página (index.html):** código como primera columna, sigla en cada proyecto, orden por defecto por fecha (más reciente arriba, sin fecha abajo), columnas «Fecha meta» y «Fin»; lee «Fecha meta» / «Fecha plan» / «Fin original».

**Pendiente:** 1) que la hoja vuelva a responder y la página cargue; 2) `ordenarTodo`; 3) decidir si volver a poner «Observación estado» en TAREAS ACTUALES de forma liviana; 4) avisar a Edwin de todos estos cambios; 5) actualizar la copia de Panel.gs.

## Regla del código y orden (2 dic 2026)

- **Código siempre en la columna A** de las 7 pestañas de datos (`moverCodigoPrimeroPanel()` lo movió; se puede volver a correr, no hace nada si ya está).
- **TAREAS BYVI y TAREAS ACTUALES (Gantt):** cada tarea sale «CÓDIGO · nombre» y cada proyecto «SIGLA · Proyecto N · …». La columna «Observaciones» pasó a **«Observación estado»** (muestra la Descripción del estado de la tarea). Las tareas no terminadas con fecha meta vencida salen en **rojo** (en TAREAS BYVI la fecha meta es FECHA META o, si está vacía, «Fin original»; en TAREAS ACTUALES es «Fin»). Lo hace `ganttCodigosPanel()`, que también corre cada hora dentro de `mantenimientoPanel()`.
- La fórmula original de TAREAS ACTUALES!A5 quedó respaldada en la pestaña oculta `_respaldo_panel`.
- En TAREAS BYVI ESPECIFICAS la columna «Eliminar» está **oculta** (no borrada).
- **Orden de filas** (hoja y página): ~~por estado~~ → revertido: por fecha de inicio, más reciente arriba, sin fecha abajo. En la hoja lo hace `ordenarBloque_` de Código.gs al editar la fecha de inicio o el Estado. TAREAS BYVI ESPECIFICAS **no** se reordena en la hoja (sus filas están enlazadas por número al Gantt); en la página sí.
- Las reglas de color del Gantt que reconocían las filas de proyecto por «^Proyecto …» se ajustaron para aceptar la sigla delante (`reglasProyectoConSiglaPanel()`).
- Los códigos de Planimetría Beauty (LLPB…, LS…) no se tocan.
- En Código.gs se ajustaron por el corrimiento de una columna: `ORDEN_CFG` (+1 en la columna de fecha) y `actualizarRendersExtra_` / `formulaRendersActuales_` (Renders extra ahora en N:O). Las funciones viejas que buscan «ACTIVIDADES GENERALES» / «ACTIVIDADES ESPECIFICAS» ya no encuentran esas pestañas (se renombraron) y no se tocaron: si Edwin las revive, sus números de columna de ESPECIFICAS van +1.

## Estado al 2 dic 2026 y cómo continuar

**Hecho (2 dic, tarde):** Código en la columna A de las 7 pestañas · Gantt con «CÓDIGO · tarea» y «SIGLA · Proyecto» · columna Observación estado con rojo por vencimiento · Observaciones (TAREAS BYVI y TAREAS ACTUALES) y Eliminar (ESPECIFICAS) ocultas/reemplazadas · orden En proceso → Terminada → Pendiente en hoja y página.

**Hecho antes:** página con Descripción del estado, Observación retraso y todas las columnas de la hoja · columnas de la hoja renombradas · filas atrasadas en rojo · fotos en los círculos · Panel.gs nuevo pegado y guardado en el Apps Script de la hoja (proyecto «Proyecto sin título», archivos Código.gs de Edwin y Panel.gs).

**Pendiente:**
1. Que el equipo llene Descripción del estado, Causa del retraso y Observación retraso.
2. Avisar a Edwin de los cambios en Código.gs (orden por estado, ORDEN_CFG +1, Renders extra en N:O, reglas de proyecto con sigla).
3. La hoja es lenta (doGet ~70 s, scripts de varios minutos): conviene revisar fórmulas pesadas como la de TAREAS ACTUALES!A5.

**Forma de trabajo con Claude:** la cuenta de GitHub no está vinculada a Claude, así que Claude trabaja desde el Chrome de Nicolás (Claude in Chrome): lee los archivos en `raw.githubusercontent.com`, los edita y los sube con el editor web de GitHub (pegando el contenido) o con Add file → Upload files (en `img/` para las fotos). En el Apps Script edita Panel.gs desde el editor y ejecuta las funciones. Los permisos de Google (ventanas emergentes) los aprueba Nicolás.

**Ojo con `Código.gs` (Gantt de Edwin):** usa números de columna fijos (ORDEN_CFG, actualizarRendersExtra_, Bitácora de cambios). No insertar ni borrar columnas en medio de las tablas; lo nuevo siempre al final (salvo Código, que va en A). Si se mueve una columna, actualizar esos números. Renombrar encabezados no lo afecta.
