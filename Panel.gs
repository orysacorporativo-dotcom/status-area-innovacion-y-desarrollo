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

// La página llama a esta URL y recibe los datos en JSON.
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const out = { actualizado: new Date().toISOString(), pestanas: {} };
  PANEL_PESTANAS.forEach(function (n) {
    const sh = ss.getSheetByName(n);
    if (!sh || sh.getLastRow() === 0) return;
    const vals = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
    let last = 0;
    vals.forEach(function (r) { for (let i = r.length - 1; i > last; i--) { if (String(r[i]).trim() !== '') { last = i; break; } } });
    out.pestanas[n] = vals.map(function (r) { return r.slice(0, last + 1); });
  });
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Ejecutar UNA vez: agrega las columnas de trazabilidad que falten en cada pestaña.
function agregarColumnasPanel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const nuevas = [
    { nombre: 'Fecha plan', busca: /^(fecha plan|fin original)/i, tipo: 'fecha' },
    { nombre: 'Fecha real', busca: /^(fecha real|fin actual)/i, tipo: 'fecha' },
    { nombre: 'Causa del retraso', busca: /^causa/i, tipo: 'causa' },
    { nombre: 'Motivo del cambio de fecha', busca: /^motivo/i, tipo: 'texto' },
    { nombre: 'Etapa del proceso', busca: /^etapa/i, tipo: 'texto' }
  ];
  const informe = [];
  PANEL_PESTANAS.forEach(function (n) {
    const sh = ss.getSheetByName(n);
    if (!sh) { informe.push(n + ': no encontrada'); return; }
    const filas = Math.min(40, sh.getLastRow());
    const vals = sh.getRange(1, 1, filas, sh.getLastColumn()).getDisplayValues();
    let hr = -1;
    for (let i = 0; i < vals.length; i++) {
      if (vals[i].some(function (c) { return /^estado$/i.test(String(c).trim()); })) { hr = i; break; }
    }
    if (hr < 0) { informe.push(n + ': no se encontró la fila de encabezados'); return; }
    const head = vals[hr];
    let lastCol = 0;
    head.forEach(function (c, i) { if (String(c).trim() !== '') lastCol = i + 1; });
    const faltan = nuevas.filter(function (c) { return !head.some(function (h) { return c.busca.test(String(h).trim()); }); });
    if (!faltan.length) { informe.push(n + ': ya tenía las columnas'); return; }
    sh.insertColumnsAfter(lastCol, faltan.length);
    const filaHead = hr + 1;
    const filasDatos = Math.max(sh.getMaxRows() - filaHead, 1);
    faltan.forEach(function (c, k) {
      const col = lastCol + 1 + k;
      sh.getRange(filaHead, lastCol).copyFormatToRange(sh, col, col, filaHead, filaHead);
      sh.getRange(filaHead, col).setValue(c.nombre);
      const datos = sh.getRange(filaHead + 1, col, filasDatos, 1);
      if (c.tipo === 'fecha') {
        datos.setNumberFormat('dd/mm/yyyy')
          .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());
      } else if (c.tipo === 'causa') {
        datos.setDataValidation(SpreadsheetApp.newDataValidation()
          .requireValueInList(['Equipo', 'Tercero'], true).setAllowInvalid(false).build());
      }
      if (c.tipo === 'texto') datos.clearDataValidations();
      sh.setColumnWidth(col, c.tipo === 'texto' ? 260 : 120);
    });
    informe.push(n + ': agregadas ' + faltan.map(function (c) { return c.nombre; }).join(', '));
  });
  Logger.log(informe.join('\n'));
}


// Ejecutar para asignar códigos (siglas del proyecto + número) a las tareas que aún no tengan.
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
    sh.getRange(hr + 2, cCod + 1, Math.max(sh.getMaxRows() - hr - 1, 1), 1).clearDataValidations(); // cod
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
