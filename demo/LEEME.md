# Demo · Trabajo abierto (rama `demo-rediseno`)

Versión de prueba del rediseño. **No está en `main` ni en GitHub Pages**: la página publicada no cambia.

- Archivo: `demo/index.html` (un solo archivo, HTML + CSS + JS).
- Lee la hoja con la **misma conexión** (Apps Script `/exec` cifrado) y pide la **misma contraseña** que la página publicada. El repositorio no contiene datos.
- Usa su propia caché (`status-id-demo-cache`) para no mezclarse con la página publicada.

## Cómo abrirla

1. En GitHub, cambiar a la rama `demo-rediseno` → carpeta `demo` → `index.html` → botón «Download raw file».
2. Abrir el archivo descargado con Chrome (doble clic). Pide la contraseña de la página la primera vez.
3. Las fotos de las personas no salen al abrirla así (muestra la inicial); el resto funciona igual.

## Qué muestra

- Solo tareas con Estado Pendiente o En proceso (y las de demora, p. ej. «Demora por prioridades», con la alerta En espera). Terminadas, «No aplica» y filas sin Estado quedan fuera.
- Filtros Todos · Nicolás · Edwin · Equipo · BYVI: actualizan indicadores, puntos de dolor y lista. Una tarea con varios responsables sale en cada uno y cuenta una vez en Todos.
- Indicadores clicables: Atrasadas · En riesgo (vence en 5 días o menos y no está en espera, misma regla) · En espera · Sin fecha meta.
- Puntos de dolor: agrupados por el motivo registrado, ordenados por cantidad de atrasadas.
- Lista de 5 columnas y ficha con Responsable · Motivo · Quién causó el retraso · Siguiente paso.

## Columnas que la demo ya sabe leer (todavía no existen en la hoja)

Al final de cada una de las 7 pestañas de datos, después de «Observación retraso»:

| Columna | Tipo |
|---|---|
| Motivo del atraso | Desplegable desde `LISTAS PANEL!A2:A` |
| Quién causó el retraso | Desplegable desde `LISTAS PANEL!B2:B` |
| Siguiente paso depende de | Desplegable desde `LISTAS PANEL!B2:B` |

Pestaña nueva `LISTAS PANEL`: A = Motivos, B = Personas o áreas. Se edita a mano, sin tocar código.
`doGet()` no necesita cambios (lee las pestañas completas). «Causa del retraso» (Equipo / Tercero) se conserva.
Hasta que existan, la demo muestra «Sin motivo registrado» y «Persona o área sin registrar»; nunca deduce estos datos del responsable ni de las observaciones.
