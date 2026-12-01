# Status · Área de Innovación y Desarrollo (Lilipink)

Página pública de trazabilidad de proyectos del área, conectada en vivo a la hoja de Google Sheets del equipo.

- **Página:** https://orysacorporativo-dotcom.github.io/status-area-innovacion-y-desarrollo/
- **Repositorio:** `orysacorporativo-dotcom/status-area-innovacion-y-desarrollo` (rama `main`, GitHub Pages desde la raíz, HTTPS obligatorio)
- **Hoja fuente:** «Gant Actividades_Pendientes_area I+D» (dueño: Edwin Alonso Cadena Guiza)
  `https://docs.google.com/spreadsheets/d/1bgDADj4DWB9w4CXPYQcU7D0maxnkGW_BfZPSpelgkTU/edit`
- **Conexión en vivo (Apps Script, aplicación web publicada por Edwin):**
  `https://script.google.com/macros/s/AKfycbzZMQuhnCdOEIIjZP80xWAa3p93b3eaRLh22Um6GKEMittxbuDDhbXZ35ick_F6OrMz/exec`

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Toda la página (HTML + CSS + JS en un solo archivo). La constante `ENDPOINT` apunta al Apps Script. |
| `Panel.gs` | Copia del archivo **Panel.gs** que vive dentro del Apps Script de la hoja (Extensiones → Apps Script). Es solo respaldo: el que corre es el de la hoja. |
| `README.md` | Este documento: estado del proyecto y cómo continuar. |

No hay que instalar nada: todo se edita en GitHub (Add file → Upload files) y en el editor de Apps Script desde el navegador.

## Cómo funciona

1. La página llama al `/exec` del Apps Script.
2. `doGet()` (en Panel.gs) lee **solo estas 7 pestañas** y devuelve sus valores en JSON:
   TAREAS BYVI ESPECIFICAS · PROYECTOS MOBILIARIO · RENDERS NAC · RENDERS INT · MANUALES · PROTOTIPOS 2026 · PROYECTOS / MANTENIMIENTO WHOLESALE.
   **SEGUIMIENTO CHINA queda fuera a propósito.** Los costos sí se muestran (decisión del usuario).
3. La página encuentra la fila de encabezados de cada pestaña buscando la celda «Estado» y ubica las columnas por nombre (no por posición).
4. Se actualiza sola cada 5 minutos y con el botón «Actualizar datos».

**Importante:** si se cambia `doGet()` en Panel.gs, Edwin (dueño) debe volver a implementar: Implementar → Gestionar implementaciones → editar → Nueva versión. Las demás funciones se pueden ejecutar desde el editor sin reimplementar.

## Columnas que se agregaron a la hoja

Al **final** de cada una de las 7 tablas (no al inicio: el Apps Script del Gantt de Edwin, archivo `Código.gs`, usa números de columna fijos y se descuadraría):

- **Fecha plan**, **Fecha real** (en TAREAS BYVI ESPECIFICAS se usan las existentes «Fin original» y «Fin actual (Gantt)»)
- **Causa del retraso** (lista: Equipo / Tercero)
- **Motivo del cambio de fecha**
- **Código** (siglas + número)
- **Etapa del proceso** (texto libre: en qué parte del proceso va la tarea)

Funciones de Panel.gs para ejecutar a mano en el editor de Apps Script:
- `agregarColumnasPanel()` → agrega las columnas que falten (no duplica).
- `asignarCodigosPanel()` → pone código a las tareas nuevas sin código (no cambia los existentes). **Correrla cuando se agreguen tareas.**

### Siglas de código
TL Tienda Lily Beauty · FB Finales Beauty · WC Wholesale / Formato carga Minis tiendas · EW Entregables Wholesale / Formato Minis · FM Formato carga Minis tiendas · CS Cierre de stock en Siberia · TP Traslado de la pantalla · SC Stand o Isla comercial · SI Solicitud Internacional · ML Mobiliario · RN Renders nacional · RI Renders internacional · MN Manuales · PT Prototipos 2026 · MW Mantenimiento wholesale.
Planimetría Beauty conserva sus códigos propios (LLPB…, LS…).

## Reglas de estado (en la página)

- **Terminada:** Estado contiene finalizado/terminada/entregado.
- **Atrasada (rojo):** no terminada y la fecha plan ya pasó. Muestra «Por qué se retrasa» con el Motivo (o aviso si falta).
- **En riesgo:** vence en 5 días o menos. **En espera:** demora/cotización/pausa. **En proceso:** proceso/fabricación.
- Fecha plan = «Fecha plan» o «Fin original»; si no hay y la tarea está abierta, se usa «FECHA FIN».
- Fecha real = «Fecha real» o «Fin actual»; si no hay y está terminada, se usa «FECHA FIN».

## Vistas de la página

- **Portada:** «Tareas y responsables» (botones Equipo, Nicolás, Edwin, Byvi) → resumen del área → siglas → tarjetas por proyecto → tarjeta «Puntos de dolor».
- **Persona** (`#/r/nicolas`, `#/r/edwin`, `#/r/byvi`, `#/r/equipo`): tareas del mes (selector de mes, por defecto el actual), las 6 más cercanas a vencer como barras, resto del mes, y sus proyectos con un tono del color de la persona. Cada tarea muestra Estado y Etapa del proceso.
- **Proyecto** (`#/p/<proyecto>` o `#/p/<proyecto>/<persona>`): anillo de avance, indicadores, estado de tareas, filtros (responsable, búsqueda, chips por estado y causa) y tabla completa a todo el ancho.
- **Todas las tareas** (`#/todas`) y **Puntos de dolor** (`#/dolor`).

Estética: blanco/gris claro estilo Apple, tipografía del sistema, acento rosado Lilipink, estados con círculos de color suave.
Colores pastel por persona (botones, avatar, panel y tarjetas de sus proyectos en tono muy tenue): Equipo menta #8FD3B6 · Nicolás naranja #F7BE8F · Edwin azul #9CC3F0 · Byvi lila #C3A8F0.

## Pendientes / ideas

- El equipo debe llenar **Causa del retraso**, **Motivo del cambio de fecha** y **Etapa del proceso** para que los análisis tengan datos.
- En varias tareas de TAREAS BYVI ESPECIFICAS «Fin actual (Gantt)» está vacío.
- Opcional: formato condicional en la hoja para pintar de rojo las filas atrasadas.
- Opcional: asignar códigos automáticamente al crear tareas (hoy se corre `asignarCodigosPanel()` a mano).
