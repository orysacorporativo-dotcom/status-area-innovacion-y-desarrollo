// Status - Área Innovación y Desarrollo · conexión en vivo para la página en GitHub Pages
// Solo se publican estas pestañas (Seguimiento China queda fuera).
const PANEL_PESTANAS = [
  'TAREAS BYVI ESPECIFICAS',
  'PROYECTOS MOBILIARIO',
  'RENDERS NAC',
  'RENDERS INT',
  'MANUALES',
  'PROTOTIPOS 2026',
  'PROYECTOS / MANTENIMIENTO WHOLESALE'
];

// Lee las siete pestañas en una petición manteniendo los valores tal como se ven en Sheets.
const PANEL_DOCUMENTO_ID = '1bgDADj4DWB9w4CXPYQcU7D0maxnkGW_BfZPSpelgkTU';

function doGet() {
  const datos = leerDatosPanel_();
  return ContentService.createTextOutput(JSON.stringify(datos))
    .setMimeType(ContentService.MimeType.JSON);
}

function leerDatosPanel_() {
  const ranges = PANEL_PESTANAS.map(nombre => "'" + nombre.replace(/'/g, "''") + "'");
  const { valueRanges } = Sheets.Spreadsheets.Values.batchGet(PANEL_DOCUMENTO_ID, {
    ranges,
    majorDimension: 'ROWS',
    valueRenderOption: 'FORMATTED_VALUE'
  });
  if (valueRanges?.length !== PANEL_PESTANAS.length) {
    throw new Error('Google Sheets devolvió una lectura incompleta del panel.');
  }

  const pestanas = {};
  PANEL_PESTANAS.forEach((nombre, i) => {
    const filas = valueRanges[i].values || [];
    const encabezado = filas.slice(0, 60).some(fila =>
      fila.some(celda => panelNorm_(celda) === 'estado')
    );
    if (!encabezado) throw new Error('No se encontró el encabezado Estado en ' + nombre);
    pestanas[nombre] = filas;
  });
  return { actualizado: new Date().toISOString(), pestanas };
}

// Prueba manual desde el editor. Registra cantidades sin imprimir los datos.
function comprobarLecturaPanel() {
  const inicio = Date.now();
  const datos = leerDatosPanel_();
  console.log(JSON.stringify({
    milisegundos: Date.now() - inicio,
    filas: Object.fromEntries(Object.entries(datos.pestanas).map(([nombre, filas]) => [nombre, filas.length]))
  }));
}

/* ---------- utilidades ---------- */
function panelNorm_(h) { return String(h).replace(/\s+/g, ' ').trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function panelHeader_(sh) {
  const filas = Math.min(60, sh.getLastRow());
  if (filas < 1) return null;
  const vals = sh.getRange(1, 1, filas, sh.getLastColumn()).getDisplayValues();
  for (let i = 0; i < vals.length; i++) {
    if (vals[i].some(function (c) { return panelNorm_(c) === 'estado'; })) {
      const head = vals[i].map(function (h) { return String(h).replace(/\s+/g, ' ').trim(); });
      let lastCol = 0; head.forEach(function (c, k) { if (c) lastCol = k + 1; });
      return { fila: i + 1, head: head, lastCol: lastCol };
    }
  }
  return null;
}
function panelCol_(head, res) { for (const re of res) { const i = head.findIndex(function (h) { return re.test(panelNorm_(h)); }); if (i >= 0) return i + 1; } return 0; }
function panelLetra_(c) { let s = ''; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; }

// Ejecutar UNA vez (dic 2026): deja las columnas como se acordó.
//  · «Observaciones» / «Comentarios/Notas» → «Descripción del estado» (mismo lugar, conserva las notas; no corre columnas del Gantt).
//  · «Motivo del cambio de fecha» → «Observación retraso».
//  · Quita «Etapa del proceso» (solo si está vacía; está al final, no corre nada).
//  · Agrega las columnas que falten.
function ajustarColumnasPanel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const informe = [];
  PANEL_PESTANAS.forEach(function (n) {
    const sh = ss.getSheetByName(n);
    if (!sh) { informe.push(n + ': no encontrada'); return; }
    let H = panelHeader_(sh);
    if (!H) { informe.push(n + ': no se encontró la fila de encabezados'); return; }
    const hechos = [];
    const cObs = panelCol_(H.head, [/^observaciones?$/, /^comentarios/]);
    if (cObs && !panelCol_(H.head, [/^descripcion del estado/])) { sh.getRange(H.fila, cObs).setValue('Descripción del estado'); sh.setColumnWidth(cObs, 280); hechos.push('Observaciones → Descripción del estado'); }
    const cMot = panelCol_(H.head, [/^motivo/]);
    if (cMot && !panelCol_(H.head, [/^observacion retraso/])) { sh.getRange(H.fila, cMot).setValue('Observación retraso'); hechos.push('Motivo → Observación retraso'); }
    const cEta = panelCol_(H.head, [/^etapa/]);
    if (cEta) {
      const n0 = sh.getLastRow() - H.fila;
      const llenas = n0 > 0 ? sh.getRange(H.fila + 1, cEta, n0, 1).getDisplayValues().filter(function (r) { return String(r[0]).trim(); }).length : 0;
      if (llenas === 0) { sh.deleteColumn(cEta); hechos.push('quitada Etapa del proceso'); }
      else hechos.push('Etapa del proceso NO se quitó: tiene ' + llenas + ' celdas con datos');
    }
    informe.push(n + ': ' + (hechos.join(', ') || 'sin cambios de nombre'));
  });
  Logger.log(informe.join('\n'));
  agregarColumnasPanel();
}

// Agrega las columnas de trazabilidad que falten en cada pestaña (al final, para no romper el Gantt de Edwin).
function agregarColumnasPanel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const nuevas = [
    { nombre: 'Descripción del estado', busca: /^(descripcion del estado|observaciones?$|comentarios)/, tipo: 'texto' },
    { nombre: 'Fecha plan', busca: /^(fecha plan|fin original)/, tipo: 'fecha' },
    { nombre: 'Fecha real', busca: /^(fecha real|fin actual)/, tipo: 'fecha' },
    { nombre: 'Causa del retraso', busca: /^causa/, tipo: 'causa' },
    { nombre: 'Observación retraso', busca: /^(observacion retraso|motivo)/, tipo: 'texto' }
  ];
  const informe = [];
  PANEL_PESTANAS.forEach(function (n) {
    const sh = ss.getSheetByName(n);
    if (!sh) { informe.push(n + ': no encontrada'); return; }
    const H = panelHeader_(sh);
    if (!H) { informe.push(n + ': no se encontró la fila de encabezados'); return; }
    const faltan = nuevas.filter(function (c) { return !H.head.some(function (h) { return c.busca.test(panelNorm_(h)); }); });
    if (!faltan.length) { informe.push(n + ': ya tenía las columnas'); return; }
    sh.insertColumnsAfter(H.lastCol, faltan.length);
    const filasDatos = Math.max(sh.getMaxRows() - H.fila, 1);
    faltan.forEach(function (c, k) {
      const col = H.lastCol + 1 + k;
      sh.getRange(H.fila, H.lastCol).copyFormatToRange(sh, col, col, H.fila, H.fila);
      sh.getRange(H.fila, col).setValue(c.nombre);
      const datos = sh.getRange(H.fila + 1, col, filasDatos, 1);
      if (c.tipo === 'fecha') {
        datos.setNumberFormat('dd/mm/yyyy')
          .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());
      } else if (c.tipo === 'causa') {
        datos.setDataValidation(SpreadsheetApp.newDataValidation()
          .requireValueInList(['Equipo', 'Tercero'], true).setAllowInvalid(false).build());
      } else datos.clearDataValidations();
      sh.setColumnWidth(col, c.tipo === 'texto' ? 280 : 120);
    });
    informe.push(n + ': agregadas ' + faltan.map(function (c) { return c.nombre; }).join(', '));
  });
  Logger.log(informe.join('\n'));
}

// Asigna códigos (siglas del proyecto + número) a las tareas que aún no tengan.
// No cambia códigos existentes. Planimetría Beauty conserva sus códigos propios (ej. LLPB002).
const PANEL_SIGLAS_PESTANA = {
  'PROYECTOS MOBILIARIO': 'ML', 'RENDERS NAC': 'RN', 'RENDERS INT': 'RI', 'MANUALES': 'MN',
  'PROTOTIPOS 2026': 'PT', 'PROYECTOS / MANTENIMIENTO WHOLESALE': 'MW'
};
function siglaProyecto_(p) {
  const s = String(p).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  if (/planimetria beauty/.test(s)) return 'PB';
  if (/tienda lily beauty/.test(s)) return 'TL';
  if (/finales beauty/.test(s)) return 'FB';
  if (/entregables wholesale/.test(s)) return 'EW';
  if (/wholesale/.test(s)) return 'WC';
  if (/formato carga/.test(s)) return 'FM';
  if (/cierre de stock/.test(s)) return 'CS';
  if (/traslado/.test(s)) return 'TP';
  if (/stand|isla/.test(s)) return 'SC';
  if (/solicitud internacional/.test(s)) return 'SI';
  const w = s.replace(/^proyecto\s*[\d.]+\s*[^a-z]*/, '').split(/[^a-z]+/).filter(function (x) { return x.length > 2; });
  return ((w[0] || 'X')[0] + (w[1] || w[0] || 'X')[0]).toUpperCase();
}
function asignarCodigosPanel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const informe = [];
  PANEL_PESTANAS.forEach(function (n) {
    const sh = ss.getSheetByName(n);
    if (!sh) return;
    const vals = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
    let hr = -1;
    for (let i = 0; i < Math.min(60, vals.length); i++) {
      if (vals[i].some(function (c) { return /^estado$/i.test(String(c).trim()); })) { hr = i; break; }
    }
    if (hr < 0) return;
    const head = vals[hr].map(function (h) { return String(h).replace(/\s+/g, ' ').trim(); });
    const norm = function (h) { return h.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
    const find = function (res) { for (const re of res) { const i = head.findIndex(function (h) { return re.test(norm(h)); }); if (i >= 0) return i; } return -1; };
    const cTit = find([/^actividad pendiente/, /^nombre de tienda/, /^manual/, /^mantenimientos?/, /^proyecto$/, /^mueble/]);
    const cProy = n === 'TAREAS BYVI ESPECIFICAS' ? find([/^proyecto$/]) : -1;
    let cCod = head.findIndex(function (h) { return /^codigo$/.test(norm(h)); });
    if (cCod < 0) {
      let last = 0; head.forEach(function (h, i) { if (h) last = i + 1; });
      sh.insertColumnsAfter(last, 1);
      sh.getRange(hr + 1, last).copyFormatToRange(sh, last + 1, last + 1, hr + 1, hr + 1);
      sh.getRange(hr + 1, last + 1).setValue('Código');
      sh.setColumnWidth(last + 1, 90);
      cCod = last;
      vals.forEach(function (r) { r.splice(cCod, 0, ''); });
    }
    sh.getRange(hr + 2, cCod + 1, Math.max(sh.getMaxRows() - hr - 1, 1), 1).clearDataValidations();
    const usados = {};
    const filas = [];
    for (let i = hr + 1; i < vals.length; i++) {
      const r = vals[i];
      const tit = String(r[cTit] || '').trim();
      if (!tit || /^total$/i.test(tit)) continue;
      let sig = cProy >= 0 ? siglaProyecto_(r[cProy]) : PANEL_SIGLAS_PESTANA[n];
      let cod = String(r[cCod] || '').trim();
      if (!cod && sig === 'PB') { const m = tit.match(/^([A-Z]{2,}\d{2,})/); if (m) cod = m[1]; }
      const mm = cod.match(/^([A-Z]+)(\d+)$/);
      if (mm) usados[mm[1]] = Math.max(usados[mm[1]] || 0, +mm[2]);
      filas.push({ i: i, sig: sig, cod: cod, orig: String(r[cCod] || '').trim() });
    }
    let nuevos = 0;
    filas.forEach(function (f) {
      if (!f.cod) { usados[f.sig] = (usados[f.sig] || 0) + 1; f.cod = f.sig + ('00' + usados[f.sig]).slice(-3); }
      if (f.cod !== f.orig) { sh.getRange(f.i + 1, cCod + 1).setValue(f.cod); nuevos++; }
    });
    informe.push(n + ': ' + nuevos + ' códigos asignados');
  });
  Logger.log(informe.join('\n'));
}

// Pinta en rojo claro las filas atrasadas, con el mismo criterio de la página:
// no está terminada y su fecha plan (o FECHA FIN si no hay plan) ya pasó.
// Es formato condicional: se actualiza solo cada día. Se agrega con la menor prioridad,
// así que no tapa los colores que ya tenga la hoja (por ejemplo el Gantt de Edwin).
function pintarAtrasadasPanel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const MARCA = 'N("panel-atraso")=0';
  const informe = [];
  PANEL_PESTANAS.forEach(function (n) {
    const sh = ss.getSheetByName(n);
    if (!sh) return;
    const H = panelHeader_(sh);
    if (!H) return;
    const cEst = panelCol_(H.head, [/^estado$/]);
    const cTit = panelCol_(H.head, [/^actividad pendiente/, /^nombre de tienda/, /^manual/, /^mantenimientos?/, /^proyecto$/, /^mueble/]);
    const cPlan = panelCol_(H.head, [/^fecha plan/, /^fin original/]);
    const cFin = panelCol_(H.head, [/^fecha fin/]);
    const reglas = sh.getConditionalFormatRules().filter(function (r) {
      const c = r.getBooleanCondition(); return !(c && String(c.getCriteriaValues()[0] || '').indexOf(MARCA) >= 0);
    });
    if (!cEst || !cTit || (!cPlan && !cFin)) { sh.setConditionalFormatRules(reglas); informe.push(n + ': sin columnas de fecha, no se pinta'); return; }
    const f0 = H.fila + 1;
    const ref = function (c) { return '$' + panelLetra_(c) + f0; };
    const aFecha = function (x) { return 'IF(ISNUMBER(' + x + '),' + x + ',IFERROR(DATEVALUE(' + x + '),""))'; };
    const fecha = cPlan && cFin ? 'IF(' + ref(cPlan) + '<>"",' + aFecha(ref(cPlan)) + ',' + aFecha(ref(cFin)) + ')' : aFecha(ref(cPlan || cFin));
    const formula = '=AND(' + MARCA + ',' + ref(cTit) + '<>"",NOT(REGEXMATCH(LOWER(' + ref(cEst) + '),"finaliz|termin|entregad|complet|listo|cerrad|no aplica")),ISNUMBER(' + fecha + '),' + fecha + '<TODAY())';
    // La hoja está en español: el formato condicional exige nombres de función y separadores del idioma de la hoja.
    const ES = { IFERROR: 'SI.ERROR', DATEVALUE: 'FECHANUMERO', ISNUMBER: 'ESNUMERO', REGEXMATCH: 'REGEXMATCH', LOWER: 'MINUSC', TODAY: 'HOY', AND: 'Y', NOT: 'NO', IF: 'SI' };
    const fx = /^es/i.test(ss.getSpreadsheetLocale()) ? formula.replace(/\b(IFERROR|DATEVALUE|ISNUMBER|REGEXMATCH|LOWER|TODAY|AND|NOT|IF)\(/g, function (m, f) { return ES[f] + '('; }).replace(/,/g, ';') : formula;
    const rango = sh.getRange(f0, 1, Math.max(sh.getMaxRows() - H.fila, 1), H.lastCol);
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(fx)
      .setBackground('#FDE4E1').setFontColor('#B3261E').setRanges([rango]).build());
    sh.setConditionalFormatRules(reglas);
    informe.push(n + ': regla de atraso aplicada');
  });
  Logger.log(informe.join('\n'));
}

// Ejecutar UNA vez: deja la asignación de códigos automática (cada hora) y pinta las atrasadas.
// Quien lo ejecute debe tener permiso de edición en la hoja; el activador queda a su nombre.
function instalarAutomatizacionPanel() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'mantenimientoPanel') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('mantenimientoPanel').timeBased().everyHours(1).create();
  mantenimientoPanel();
  pintarAtrasadasPanel();
  Logger.log('Listo: códigos automáticos cada hora y filas atrasadas en rojo.');
}
function mantenimientoPanel() {
  asignarCodigosPanel();
}
