/**
 * Validador de inspecciones — Google Apps Script
 *
 * Corre dentro de la planilla. Revisa el detalle, escribe los hallazgos en una
 * hoja aparte y manda un resumen diario con lo que está por vencer.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * REGLA DE SEGURIDAD
 *
 * Este script NUNCA escribe sobre los datos existentes. Solo:
 *   · crea y actualiza hojas propias, todas con prefijo "_"
 *   · lee el resto
 *
 * La única función que toca una hoja de datos es `agregarListaDeCausas()`, que
 * añade una lista desplegable en una columna nueva al final. Está separada del
 * resto y pide confirmación. Ninguna otra función modifica nada.
 * ─────────────────────────────────────────────────────────────────────────
 */

const CFG = {
  hojaDetalle: 'Detalle WTG',   // hoja que se audita; cambiar si se llama distinto
  hojaErrores: '_Errores',
  hojaResumen: '_Resumen',
  slaDias: 14,
  avisarDias: 4,
  destinatarios: [],            // vacío = solo al dueño de la planilla
  zona: 'America/Argentina/Buenos_Aires',
  diaPrimero: true,             // fechas día/mes/año
  // URL pública del tablero para deep-links en el correo (sin datos de planilla).
  urlTablero: 'https://tablero-aerogeneradores-dss11.vercel.app',
  // % de jornadas contaminadas del mes a partir del cual el correo marca alerta.
  umbralContamMes: 25,
  // % de atrapadas t2 sobre turbinas totales que dispara prefijo [Subida] en el asunto.
  umbralAtrapadaT2: 15,
  // Mínimo de parques en doble presión (t2 + standby viento) para prefijo [Doble].
  umbralDoblePresion: 1,
  // Subida de nDoble vs correo anterior que dispara prefijo [Doble↑] y bloque HTML.
  umbralSubidaNDoble: 2,
  // Mediana de entrada real (min) que dispara prefijo [Acceso] en el asunto.
  // H5: la entrada al parque es el grueso del desplazamiento; >90 min conviene mirar.
  umbralEntradaMin: 90,
  // % de turbinas en Zoomable por debajo del cual se antepone [Cobertura].
  // Bajo = campaña capturó pero la plataforma no refleja el avance (o hay hueco masivo).
  umbralCoberturaZoom: 50,
  // Mínimo de WTG para que [Cobertura] aplique (evita ruido en muestras chicas).
  minWtgCobertura: 10,
  // Gmail recorta la bandeja ~100 caracteres; se conserva «1º parque» al final.
  maxAsunto: 100
};

/* ═══════════════════════════════════════════════════════════════════
   MENÚ
   ═══════════════════════════════════════════════════════════════════ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Validación')
    .addItem('Revisar ahora', 'validarAhora')
    .addItem('Ver resumen', 'construirResumen')
    .addSeparator()
    .addItem('Enviarme el resumen por correo', 'enviarResumen')
    .addItem('Activar revisión diaria', 'instalarDisparador')
    .addItem('Desactivar revisión diaria', 'quitarDisparador')
    .addSeparator()
    .addItem('Agregar lista de causas de standby…', 'agregarListaDeCausas')
    .addToUi();
}

/* ═══════════════════════════════════════════════════════════════════
   MAPEO DE COLUMNAS — reconoce el encabezado aunque cambie de posición
   ═══════════════════════════════════════════════════════════════════ */

const CAMPOS = {
  parque:   ['parque', 'parque eolico', 'sitio', 'planta'],
  wtg:      ['wtg', 'nombre wtg', 'turbina', 'aerogenerador'],
  fecha:    ['fecha de inspeccion', 'fecha inspeccion', 'fecha'],
  dia:      ['dia'],
  mes:      ['mes'],
  anio:     ['anio', 'ano', 'year'],
  zoomable: ['zoomable', 'fecha zoomable', 'subida', 'plataforma'],
  // Worker = app de captura (NearthWIND); el hueco con Zoomable es t2 (H2).
  worker:   ['worker', 'fecha worker', 'nearthwind', 'app captura', 'fecha app', 'captura app'],
  reporte:  ['reporte', 'fecha reporte', 'informe', 'publicado'],
  standby:  ['stand by', 'standby', 'horas stand by', 'espera'],
  ingreso:  ['ingreso wtg', 'stop', 'ingreso'],
  salida:   ['salida wtg', 'esfuerzo final', 'run', 'salida'],
  // Primer traslado del día ≈ entrada al parque; el resto son saltos (H5).
  traslado: ['traslado', 'tras wtg', 'traslado wtg', 'tiempo traslado'],
  obs:      ['observaciones', 'observacion', 'notas', 'comentarios'],
  equipo:   ['equipo', 'responsable', 'piloto', 'cuadrilla'],
  causa:    ['causa', 'causa standby', 'motivo']
};

function normalizar_(s) {
  return String(s == null ? '' : s)
    .toLowerCase().trim()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Dos pasadas: primero todas las coincidencias exactas, después las parciales.
 * Si se hace en una sola pasada, un alias genérico se queda con la columna que
 * otro campo reclama de forma exacta.
 */
function mapearColumnas_(encabezados) {
  const H = encabezados.map(normalizar_);
  const usadas = {};
  const mapa = {};

  Object.keys(CAMPOS).forEach(function (campo) {
    for (let i = 0; i < CAMPOS[campo].length; i++) {
      const alias = normalizar_(CAMPOS[campo][i]);
      const idx = H.indexOf(alias);
      if (idx >= 0 && !usadas[idx]) { mapa[campo] = idx; usadas[idx] = true; return; }
    }
  });

  Object.keys(CAMPOS).forEach(function (campo) {
    if (mapa[campo] != null) return;
    for (let i = 0; i < CAMPOS[campo].length; i++) {
      const alias = normalizar_(CAMPOS[campo][i]);
      if (alias.length < 3) continue;
      for (let j = 0; j < H.length; j++) {
        if (usadas[j] || H[j].length <= 2) continue;
        if (H[j].indexOf(alias) >= 0 || alias.indexOf(H[j]) >= 0) {
          mapa[campo] = j; usadas[j] = true; return;
        }
      }
    }
  });

  return mapa;
}

/* ═══════════════════════════════════════════════════════════════════
   CONVERSIÓN
   ═══════════════════════════════════════════════════════════════════ */

const DIA_MS = 86400000;

function hoy_() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function aFecha_(v) {
  if (v instanceof Date && !isNaN(v)) { const d = new Date(v); d.setHours(0,0,0,0); return d; }
  const s = String(v == null ? '' : v).trim();
  if (!s) return null;

  let m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
  if (m) return armar_(+m[1], +m[2], +m[3]);

  m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/);
  if (!m) return null;
  let a = +m[1], b = +m[2], y = +m[3];
  if (y < 100) y += 2000;
  let dia, mes;
  if (a > 12 && b <= 12) { dia = a; mes = b; }
  else if (b > 12 && a <= 12) { dia = b; mes = a; }
  else if (CFG.diaPrimero) { dia = a; mes = b; }
  else { dia = b; mes = a; }
  return armar_(y, mes, dia);
}

function armar_(y, m, d) {
  if (!(y >= 1990 && y <= 2100) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return null;
  const dt = new Date(y, m - 1, d);
  return (dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d) ? dt : null;
}

/** Worker: fecha, sí/no o número > 0. null si vacío. */
function aWorker_(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date && !isNaN(v)) return v;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number' && isFinite(v)) return v > 0 ? v : null;
  const d = aFecha_(v);
  if (d) return d;
  const s = String(v).trim();
  if (!s) return null;
  const low = s.toLowerCase();
  if (low === 'si' || low === 'sí' || low === 'yes' || low === '1' || low === 'true' || low === 'x') return true;
  if (low === 'no' || low === 'n' || low === '0' || low === 'false' || low === '-') return false;
  const n = parseFloat(s.replace('%', '').replace(',', '.'));
  if (isFinite(n) && n > 0) return n;
  return null;
}

function enAppCaptura_(t) {
  if (!t) return false;
  if (t.worker instanceof Date && !isNaN(t.worker)) return true;
  if (t.worker === true) return true;
  if (typeof t.worker === 'number' && t.worker > 0) return true;
  return false;
}

/** Estación de la cadena: plataforma | atrapada_t2 | sin_captura | sin_vuelo */
function estacionCadena_(t, tieneWorker) {
  if (!t || !t.wtg) return 'sin_wtg';
  if (t.zoomable) return 'plataforma';
  if (tieneWorker) {
    if (enAppCaptura_(t)) return 'atrapada_t2';
    if (t.fecha) return 'sin_captura';
    return 'sin_vuelo';
  }
  if (t.fecha) return 'atrapada_t2';
  return 'sin_vuelo';
}

/** Misma fórmula que el tablero: n × (1 + medDías / sla). */
function scoreDesatascarT2_(n, medDias, sla) {
  const atr = Math.max(0, +n || 0);
  if (!atr) return 0;
  const med = Math.max(0, medDias == null ? 0 : +medDias || 0);
  const s = Math.max(1, +sla || 14);
  return Math.round(atr * (1 + med / s) * 100) / 100;
}

/** Suma de scores y primer parque del ranking (prioridad de subida). */
function rankingPrioridadT2_(resumen, sla) {
  const list = (resumen || [])
    .filter(function (r) { return (r.atrapadaT2 || 0) > 0; })
    .map(function (r) {
      const sc = r.scoreT2 != null ? r.scoreT2 : scoreDesatascarT2_(r.atrapadaT2, r.medDiasT2, sla);
      return { parque: r.parque, atrapadaT2: r.atrapadaT2 || 0, medDiasT2: r.medDiasT2, score: sc };
    })
    .sort(function (a, b) { return b.score - a.score || b.atrapadaT2 - a.atrapadaT2; });
  let total = 0;
  list.forEach(function (r) { total += r.score; });
  return {
    list: list,
    total: Math.round(total * 100) / 100,
    top: list.length ? list[0] : null
  };
}

/**
 * TSV del ranking t2 (paridad con el tablero). Sin personas ni observaciones:
 * sirve para pegar en Sheets o guardar como «ranking de la semana».
 */
function tsvRankingT2_(resumen, sla) {
  const prio = rankingPrioridadT2_(resumen, sla);
  const cab = 'rank\tparque\tatrapadas\tmed_dias\tscore';
  if (!prio.list.length) return cab + '\n';
  const lineas = prio.list.map(function (r, i) {
    return [i + 1, r.parque, r.atrapadaT2,
      r.medDiasT2 != null ? r.medDiasT2 : '', r.score].join('\t');
  });
  return cab + '\n' + lineas.join('\n');
}

/** Snapshot liviano del ranking t2 para PropertiesService (solo conteos). */
function packSnapshotRankingT2_(resumen, sla, fechaIso) {
  const prio = rankingPrioridadT2_(resumen, sla);
  return {
    v: 1,
    tipo: 'tablero-rank-t2-gs',
    fecha: fechaIso || '',
    filas: prio.list.map(function (r, i) {
      return {
        rank: i + 1,
        parque: r.parque,
        atrapadas: r.atrapadaT2 || 0,
        medDias: r.medDiasT2 != null ? r.medDiasT2 : null,
        score: r.score
      };
    })
  };
}

function claveParqueRank_(p) {
  return String(p || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Diff entre dos listas de ranking (misma idea que el tablero).
 * antes/ahora: [{parque, atrapadas, score, rank}]
 */
function diffRankingT2Listas_(antes, ahora) {
  if (!Array.isArray(antes) || !Array.isArray(ahora)) {
    return { ok: false, mensaje: 'Se esperan dos listas de ranking.' };
  }
  const mapA = {};
  antes.forEach(function (r, i) {
    const k = claveParqueRank_(r.parque);
    if (!k) return;
    mapA[k] = {
      parque: r.parque,
      rank: r.rank != null ? r.rank : i + 1,
      atrapadas: r.atrapadas || 0,
      score: r.score != null ? r.score : 0
    };
  });
  const mapB = {};
  ahora.forEach(function (r, i) {
    const k = claveParqueRank_(r.parque);
    if (!k) return;
    mapB[k] = {
      parque: r.parque,
      rank: r.rank != null ? r.rank : i + 1,
      atrapadas: r.atrapadas || 0,
      score: r.score != null ? r.score : 0
    };
  });
  const keys = {};
  Object.keys(mapA).forEach(function (k) { keys[k] = true; });
  Object.keys(mapB).forEach(function (k) { keys[k] = true; });
  const porParque = [];
  Object.keys(keys).forEach(function (k) {
    const a = mapA[k], b = mapB[k];
    if (!a) {
      porParque.push({
        parque: b.parque, nuevo: true,
        dAtr: b.atrapadas, dSc: b.score,
        atrAntes: 0, atrAhora: b.atrapadas
      });
      return;
    }
    if (!b) {
      porParque.push({
        parque: a.parque, salio: true,
        dAtr: -a.atrapadas, dSc: -a.score,
        atrAntes: a.atrapadas, atrAhora: 0
      });
      return;
    }
    porParque.push({
      parque: b.parque,
      dAtr: b.atrapadas - a.atrapadas,
      dSc: Math.round((b.score - a.score) * 100) / 100,
      atrAntes: a.atrapadas, atrAhora: b.atrapadas,
      rankAntes: a.rank, rankAhora: b.rank
    });
  });
  porParque.sort(function (x, y) {
    return (y.dSc || 0) - (x.dSc || 0) || (y.dAtr || 0) - (x.dAtr || 0);
  });
  let totAtrAntes = 0, totAtrAhora = 0, totScAntes = 0, totScAhora = 0;
  antes.forEach(function (r) {
    totAtrAntes += r.atrapadas || 0;
    totScAntes += r.score || 0;
  });
  ahora.forEach(function (r) {
    totAtrAhora += r.atrapadas || 0;
    totScAhora += r.score || 0;
  });
  const dAtr = totAtrAhora - totAtrAntes;
  const dSc = Math.round((totScAhora - totScAntes) * 100) / 100;
  let titulo;
  if (dAtr < 0 && dSc <= 0) titulo = 'El ranking mejoró: bajaron atrapadas t2.';
  else if (dAtr > 0 || dSc > 0) titulo = 'El ranking empeoró: creció el hueco t2.';
  else titulo = 'Sin cambios de fondo en el ranking t2.';
  const empeoraron = porParque.filter(function (p) {
    return (p.dAtr > 0 || p.dSc > 0) && !p.salio;
  });
  const mejoraron = porParque.filter(function (p) {
    return (p.dAtr < 0 || p.dSc < 0) && !p.nuevo;
  });
  return {
    ok: true, titulo: titulo,
    totAtrAntes: totAtrAntes, totAtrAhora: totAtrAhora, dAtr: dAtr,
    totScAntes: Math.round(totScAntes * 100) / 100,
    totScAhora: Math.round(totScAhora * 100) / 100,
    dSc: dSc,
    porParque: porParque,
    empeoraron: empeoraron,
    mejoraron: mejoraron,
    peor: empeoraron.length ? empeoraron[0] : null,
    mejor: mejoraron.length
      ? mejoraron.slice().sort(function (a, b) {
          return (a.dSc || 0) - (b.dSc || 0) || (a.dAtr || 0) - (b.dAtr || 0);
        })[0]
      : null
  };
}

function leerSnapshotRankingT2_() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty('RANK_T2_PREV');
    if (!raw) return { ok: false, motivo: 'vacio' };
    const pack = JSON.parse(raw);
    if (!pack || pack.tipo !== 'tablero-rank-t2-gs' || !Array.isArray(pack.filas)) {
      return { ok: false, motivo: 'formato' };
    }
    return { ok: true, pack: pack };
  } catch (e) {
    return { ok: false, motivo: 'error' };
  }
}

function guardarSnapshotRankingT2_(pack) {
  try {
    PropertiesService.getScriptProperties()
      .setProperty('RANK_T2_PREV', JSON.stringify(pack));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Snapshot de nDoble (parques en doble presión) para el correo siguiente.
 * Solo el número + fecha: sin planilla ni personas.
 */
function packSnapshotNDoble_(nDoble, fechaIso) {
  return {
    v: 1,
    tipo: 'tablero-ndoble-gs',
    fecha: fechaIso || null,
    n: Math.max(0, Math.round(+nDoble || 0))
  };
}

function leerSnapshotNDoble_() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty('NDOBLE_PREV');
    if (!raw) return { ok: false, motivo: 'vacio' };
    const pack = JSON.parse(raw);
    if (!pack || pack.tipo !== 'tablero-ndoble-gs') return { ok: false, motivo: 'formato' };
    return { ok: true, pack: pack };
  } catch (e) {
    return { ok: false, motivo: 'error' };
  }
}

function guardarSnapshotNDoble_(pack) {
  try {
    PropertiesService.getScriptProperties()
      .setProperty('NDOBLE_PREV', JSON.stringify(pack));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Diff de nDoble vs último correo. Dispara triage si sube ≥ umbral.
 * Cambia decisión: el asunto avisa «creció la doble presión» sin abrir el HTML.
 */
function diffNDobleSnapshot_(nActual, umbralSubida) {
  const u = umbralSubida != null ? +umbralSubida : 2;
  const prev = leerSnapshotNDoble_();
  const n = Math.max(0, Math.round(+nActual || 0));
  if (!prev.ok) {
    return {
      ok: true,
      hayPrev: false,
      nAntes: null,
      nAhora: n,
      d: null,
      alertaSubida: false,
      titulo: 'Sin snapshot previo de nDoble.'
    };
  }
  const nAntes = prev.pack.n != null ? prev.pack.n : 0;
  const d = n - nAntes;
  const alertaSubida = d >= u;
  let titulo;
  if (d > 0) titulo = 'Subió la doble presión (+' + d + ' parque(s)).';
  else if (d < 0) titulo = 'Bajó la doble presión (' + d + ').';
  else titulo = 'nDoble estable (' + n + ').';
  return {
    ok: true,
    hayPrev: true,
    nAntes: nAntes,
    nAhora: n,
    d: d,
    alertaSubida: alertaSubida,
    fechaPrev: prev.pack.fecha || null,
    titulo: titulo
  };
}

function htmlDiffNDobleCorreo_(dif) {
  if (!dif || !dif.ok || !dif.hayPrev) return '';
  const bg = dif.alertaSubida ? '#fdecea' : '#f5f7fa';
  const border = dif.alertaSubida ? '#c0392b' : '#616e7c';
  return '<p style="margin:0 0 14px;padding:10px 14px;background:' + bg +
    ';border-left:3px solid ' + border + ';font-size:13px">' +
    '<b>Doble presión vs correo anterior' +
    (dif.fechaPrev ? ' (' + dif.fechaPrev + ')' : '') + ':</b> ' +
    dif.nAntes + ' → ' + dif.nAhora +
    (dif.d != null ? ' (' + (dif.d > 0 ? '+' : '') + dif.d + ')' : '') +
    '. ' + dif.titulo +
    (dif.alertaSubida
      ? ' <b style="color:#c0392b">Alerta: subió ≥ umbral.</b>'
      : '') +
    '</p>';
}

/**
 * Compara el ranking actual con el guardado en el último correo y
 * devuelve HTML de bloque + el pack a guardar después del envío.
 */
function bloqueDiffRankingCorreo_(resumen, sla, fechaIso) {
  const actual = packSnapshotRankingT2_(resumen, sla, fechaIso);
  const prev = leerSnapshotRankingT2_();
  if (!prev.ok || !prev.pack.filas || !prev.pack.filas.length) {
    return { html: '', pack: actual, hayDiff: false };
  }
  const dif = diffRankingT2Listas_(prev.pack.filas, actual.filas);
  if (!dif.ok) return { html: '', pack: actual, hayDiff: false };
  const sig = function (v) { return (v > 0 ? '+' : '') + v; };
  let html = '<h3 style="font-size:14px;margin:0 0 4px">Cambio del ranking t2' +
    (prev.pack.fecha ? ' (vs ' + prev.pack.fecha + ')' : '') + '</h3>';
  html += '<p style="margin:0 0 8px;font-size:13px;color:#616e7c">' +
    '<b>' + dif.titulo + '</b> Atrapadas ' + dif.totAtrAntes + ' → ' + dif.totAtrAhora +
    ' (' + sig(dif.dAtr) + '); score ' + dif.totScAntes + ' → ' + dif.totScAhora +
    ' (' + sig(dif.dSc) + ').' +
    (dif.peor ? ' Empeoró más: <b>' + dif.peor.parque + '</b> (' + sig(dif.peor.dAtr) + ' atr).' : '') +
    (dif.mejor ? ' Mejoró más: <b>' + dif.mejor.parque + '</b> (' + sig(dif.mejor.dAtr) + ' atr).' : '') +
    '</p>';
  if (dif.porParque.length) {
    html += '<table style="border-collapse:collapse;width:100%;margin-bottom:16px"><tr>' +
      ['Parque', 'Antes', 'Ahora', 'Δ atr', 'Δ sc']
        .map(function (t) {
          return '<th style="text-align:left;padding:6px 10px;background:#1f2933;color:#fff;' +
            'font-size:11px;letter-spacing:.06em;text-transform:uppercase">' + t + '</th>';
        }).join('') + '</tr>';
    dif.porParque.slice(0, 10).forEach(function (p) {
      const rojo = p.dAtr > 0 || p.dSc > 0;
      const td = 'style="padding:6px 10px;border-bottom:1px solid #e4e7eb"';
      html += '<tr>' +
        '<td ' + td + '>' + p.parque +
        (p.nuevo ? ' <span style="color:#946200">(nuevo)</span>' : '') +
        (p.salio ? ' <span style="color:#9aa5b1">(salió)</span>' : '') + '</td>' +
        '<td ' + td + '>' + (p.atrAntes != null ? p.atrAntes : '—') + '</td>' +
        '<td ' + td + '>' + (p.atrAhora != null ? p.atrAhora : '—') + '</td>' +
        '<td ' + td + ' style="padding:6px 10px;font-weight:600;' +
          (rojo ? 'color:#c0392b' : (p.dAtr < 0 ? 'color:#0a6b48' : '')) + '">' +
          sig(p.dAtr) + '</td>' +
        '<td ' + td + '>' + sig(p.dSc) + '</td></tr>';
    });
    html += '</table>';
  }
  return { html: html, pack: actual, hayDiff: true, dif: dif };
}

/**
 * Recorta el asunto del correo para la bandeja (Gmail corta ~100 caracteres).
 * Conserva prefijos de triage ([Subida], [Calidad dato]) al inicio y, si cabe,
 * el tramo « · 1º Parque» al final: es lo que decide la acción al abrir.
 */
function truncarAsuntoCorreo_(s, max) {
  max = max == null ? 100 : (+max || 100);
  s = String(s == null ? '' : s);
  if (max < 8) return s.slice(0, Math.max(0, max));
  if (s.length <= max) return s;

  const colaMatch = s.match(/ · 1º .+$/);
  const cola = colaMatch ? colaMatch[0] : '';
  // Solo reubicar la cola si deja espacio útil al cuerpo del asunto.
  if (cola && cola.length <= max - 24) {
    const cuerpo = s.slice(0, s.length - cola.length);
    const room = max - cola.length;
    if (cuerpo.length <= room) return cuerpo + cola;
    let cabeza = cuerpo.slice(0, Math.max(0, room - 1));
    const sp = cabeza.lastIndexOf(' ');
    if (sp > room * 0.5) cabeza = cabeza.slice(0, sp);
    cabeza = cabeza.replace(/[,\s·]+$/g, '') + '…';
    // Si aún se pasa (ellipsis + cola), recortar más.
    while (cabeza.length + cola.length > max && cabeza.length > 4) {
      cabeza = cabeza.slice(0, -2).replace(/[,\s·…]+$/g, '') + '…';
    }
    return (cabeza + cola).slice(0, max);
  }

  let out = s.slice(0, max - 1);
  const sp = out.lastIndexOf(' ');
  if (sp > max * 0.55) out = out.slice(0, sp);
  return out.replace(/[,\s·]+$/g, '') + '…';
}

/**
 * Score doble reducido: atrapadas t2 + 0,75 × horas standby viento.
 * Paridad aproximada con scoreDoblePresion del tablero (sin score t2 completo).
 */
function scoreDoblePresionGs_(atrapadaT2, standbyVientoMin, pesoH) {
  const a = Math.max(0, +atrapadaT2 || 0);
  const h = Math.max(0, (+standbyVientoMin || 0) / 60);
  const w = pesoH != null ? +pesoH : 0.75;
  return Math.round((a + w * h) * 100) / 100;
}

/**
 * Parques con atrapadas t2 y standby clasificado como viento (doble presión).
 * Incluye score doble para ranking y diff entre correos.
 */
function contarDoblePresion_(filas, resumen) {
  const vientoCod = { VIENTO_ALTO: true, VIENTO_BAJO: true };
  const sbPor = {};
  (filas || []).forEach(function (f) {
    if (!f || !f.parque) return;
    const cod = f.causa && f.causa.cod;
    if (!cod || !vientoCod[cod]) return;
    const min = f.standbyMin || 0;
    if (min <= 0) return;
    const k = f.claveParque || claveParque_(f.parque);
    if (!sbPor[k]) sbPor[k] = { parque: f.parque, min: 0 };
    sbPor[k].min += min;
  });
  const dobles = [];
  (resumen || []).forEach(function (r) {
    if (!r || !(r.atrapadaT2 > 0)) return;
    const k = r.clave || claveParque_(r.parque);
    const sb = sbPor[k];
    if (sb && sb.min > 0) {
      const sc = scoreDoblePresionGs_(r.atrapadaT2, sb.min, 0.75);
      dobles.push({
        parque: r.parque,
        atrapadaT2: r.atrapadaT2,
        standbyVientoMin: sb.min,
        scoreDoble: sc
      });
    }
  });
  dobles.sort(function (a, b) {
    return (b.scoreDoble || 0) - (a.scoreDoble || 0) ||
      (b.atrapadaT2 || 0) - (a.atrapadaT2 || 0);
  });
  return { n: dobles.length, dobles: dobles };
}

/** Snapshot ranking doble para PropertiesService (solo conteos). */
function packSnapshotRankingDoble_(dobles, fechaIso) {
  const filas = (dobles || []).map(function (d, i) {
    return {
      rank: i + 1,
      parque: d.parque,
      atrapadas: d.atrapadaT2 || 0,
      scoreDoble: d.scoreDoble != null
        ? d.scoreDoble
        : scoreDoblePresionGs_(d.atrapadaT2, d.standbyVientoMin, 0.75),
      standbyVientoMin: d.standbyVientoMin || 0
    };
  });
  return {
    v: 1,
    tipo: 'tablero-rank-doble-gs',
    fecha: fechaIso || '',
    filas: filas
  };
}

function leerSnapshotRankingDoble_() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty('RANK_DOBLE_PREV');
    if (!raw) return { ok: false, motivo: 'vacio' };
    const pack = JSON.parse(raw);
    if (!pack || pack.tipo !== 'tablero-rank-doble-gs' || !Array.isArray(pack.filas)) {
      return { ok: false, motivo: 'formato' };
    }
    return { ok: true, pack: pack };
  } catch (e) {
    return { ok: false, motivo: 'error' };
  }
}

function guardarSnapshotRankingDoble_(pack) {
  try {
    PropertiesService.getScriptProperties()
      .setProperty('RANK_DOBLE_PREV', JSON.stringify(pack));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Diff de ranking doble entre dos listas [{parque, atrapadas, scoreDoble, rank}].
 * Cambia decisión: qué parque empeoró en viento×t2 desde el correo anterior.
 */
function diffRankingDobleListas_(antes, ahora) {
  if (!Array.isArray(antes) || !Array.isArray(ahora)) {
    return { ok: false, mensaje: 'Se esperan dos listas de ranking doble.' };
  }
  const mapA = {};
  antes.forEach(function (r, i) {
    const k = claveParqueRank_(r.parque);
    if (!k) return;
    mapA[k] = {
      parque: r.parque,
      rank: r.rank != null ? r.rank : i + 1,
      atrapadas: r.atrapadas || 0,
      scoreDoble: r.scoreDoble != null ? r.scoreDoble : 0
    };
  });
  const mapB = {};
  ahora.forEach(function (r, i) {
    const k = claveParqueRank_(r.parque);
    if (!k) return;
    mapB[k] = {
      parque: r.parque,
      rank: r.rank != null ? r.rank : i + 1,
      atrapadas: r.atrapadas || 0,
      scoreDoble: r.scoreDoble != null ? r.scoreDoble : 0
    };
  });
  const keys = {};
  Object.keys(mapA).forEach(function (k) { keys[k] = true; });
  Object.keys(mapB).forEach(function (k) { keys[k] = true; });
  const porParque = [];
  let totScA = 0, totScB = 0, totAtrA = 0, totAtrB = 0;
  Object.keys(keys).forEach(function (k) {
    const a = mapA[k], b = mapB[k];
    if (a) { totScA += a.scoreDoble; totAtrA += a.atrapadas; }
    if (b) { totScB += b.scoreDoble; totAtrB += b.atrapadas; }
    if (!a) {
      porParque.push({
        parque: b.parque, rankAntes: null, rankAhora: b.rank,
        scAntes: null, scAhora: b.scoreDoble, dSc: b.scoreDoble,
        atrAntes: null, atrAhora: b.atrapadas, dAtr: b.atrapadas,
        nuevo: true, salio: false
      });
      return;
    }
    if (!b) {
      porParque.push({
        parque: a.parque, rankAntes: a.rank, rankAhora: null,
        scAntes: a.scoreDoble, scAhora: null, dSc: -a.scoreDoble,
        atrAntes: a.atrapadas, atrAhora: null, dAtr: -a.atrapadas,
        nuevo: false, salio: true
      });
      return;
    }
    porParque.push({
      parque: b.parque,
      rankAntes: a.rank, rankAhora: b.rank,
      scAntes: a.scoreDoble, scAhora: b.scoreDoble,
      dSc: Math.round((b.scoreDoble - a.scoreDoble) * 100) / 100,
      atrAntes: a.atrapadas, atrAhora: b.atrapadas,
      dAtr: b.atrapadas - a.atrapadas,
      nuevo: false, salio: false
    });
  });
  porParque.sort(function (x, y) {
    return (y.dSc || 0) - (x.dSc || 0) || (y.dAtr || 0) - (x.dAtr || 0);
  });
  const dSc = Math.round((totScB - totScA) * 100) / 100;
  const dAtr = totAtrB - totAtrA;
  let titulo;
  if (dSc > 0) titulo = 'Subió la presión doble (viento × t2).';
  else if (dSc < 0 && dAtr <= 0) titulo = 'Bajó el score doble y no crecieron las atrapadas.';
  else if (dAtr < 0) titulo = 'Bajaron atrapadas en parques con viento.';
  else if (dAtr > 0) titulo = 'Más atrapadas en parques con viento.';
  else titulo = 'Sin cambios de fondo en doble presión.';
  const peores = porParque.filter(function (p) { return (p.dSc || 0) > 0; });
  const mejores = porParque.filter(function (p) { return (p.dSc || 0) < 0; });
  return {
    ok: true,
    titulo: titulo,
    dSc: dSc,
    dAtr: dAtr,
    totScAntes: Math.round(totScA * 100) / 100,
    totScAhora: Math.round(totScB * 100) / 100,
    totAtrAntes: totAtrA,
    totAtrAhora: totAtrB,
    porParque: porParque,
    peor: peores[0] || null,
    mejor: mejores.length ? mejores[mejores.length - 1] : null
  };
}

/**
 * HTML del diff de ranking doble vs correo anterior + pack a persistir.
 */
function bloqueDiffRankingDobleCorreo_(dobles, fechaIso) {
  const actual = packSnapshotRankingDoble_(dobles, fechaIso);
  const prev = leerSnapshotRankingDoble_();
  if (!prev.ok || !prev.pack.filas || !prev.pack.filas.length) {
    return { html: '', pack: actual, hayDiff: false };
  }
  if (!actual.filas.length && !prev.pack.filas.length) {
    return { html: '', pack: actual, hayDiff: false };
  }
  const dif = diffRankingDobleListas_(prev.pack.filas, actual.filas);
  if (!dif.ok) return { html: '', pack: actual, hayDiff: false };
  const sig = function (v) { return (v > 0 ? '+' : '') + v; };
  let html = '<h3 style="font-size:14px;margin:0 0 4px">Cambio del ranking doble' +
    (prev.pack.fecha ? ' (vs ' + prev.pack.fecha + ')' : '') + '</h3>';
  html += '<p style="margin:0 0 8px;font-size:13px;color:#616e7c">' +
    '<b>' + dif.titulo + '</b> Score doble ' + dif.totScAntes + ' → ' + dif.totScAhora +
    ' (' + sig(dif.dSc) + '); atrapadas ' + dif.totAtrAntes + ' → ' + dif.totAtrAhora +
    ' (' + sig(dif.dAtr) + ').' +
    (dif.peor ? ' Empeoró más: <b>' + dif.peor.parque + '</b> (sc ' + sig(dif.peor.dSc) + ').' : '') +
    (dif.mejor ? ' Mejoró más: <b>' + dif.mejor.parque + '</b> (sc ' + sig(dif.mejor.dSc) + ').' : '') +
    '</p>';
  if (dif.porParque.length) {
    html += '<table style="border-collapse:collapse;width:100%;margin-bottom:16px"><tr>' +
      ['Parque', 'Sc antes', 'Sc ahora', 'Δ sc', 'Δ atr']
        .map(function (t) {
          return '<th style="text-align:left;padding:6px 10px;background:#1f2933;color:#fff;' +
            'font-size:11px;letter-spacing:.06em;text-transform:uppercase">' + t + '</th>';
        }).join('') + '</tr>';
    dif.porParque.slice(0, 10).forEach(function (p) {
      const rojo = p.dSc > 0 || p.dAtr > 0;
      const td = 'style="padding:6px 10px;border-bottom:1px solid #e4e7eb"';
      html += '<tr>' +
        '<td ' + td + '>' + p.parque +
        (p.nuevo ? ' <span style="color:#946200">(nuevo)</span>' : '') +
        (p.salio ? ' <span style="color:#9aa5b1">(salió)</span>' : '') + '</td>' +
        '<td ' + td + '>' + (p.scAntes != null ? p.scAntes : '—') + '</td>' +
        '<td ' + td + '>' + (p.scAhora != null ? p.scAhora : '—') + '</td>' +
        '<td ' + td + ' style="padding:6px 10px;font-weight:600;' +
          (rojo ? 'color:#c0392b' : (p.dSc < 0 ? 'color:#0a6b48' : '')) + '">' +
          sig(p.dSc) + '</td>' +
        '<td ' + td + '>' + sig(p.dAtr) + '</td></tr>';
    });
    html += '</table>';
  }
  return { html: html, pack: actual, hayDiff: true, dif: dif };
}

/**
 * KPI compacto de jornada para el asunto: entrada real (mediana) y contaminadas.
 * Paridad con el bloque HTML «Entrada al parque y traslados» (H4/H5).
 * Devuelve '' si no hay jorn con datos útiles.
 */
function kpiJornadaAsunto_(jorn) {
  if (!jorn || !jorn.n) return '';
  const partes = [];
  if (jorn.entradaMediana != null && jorn.entradaMediana >= 0) {
    partes.push('ent ' + fHoras_(jorn.entradaMediana));
  }
  if (jorn.entradaDeclarada != null && jorn.entradaMediana != null &&
      jorn.entradaDeclarada > jorn.entradaMediana + 15) {
    // Declarado muy por encima de real → standby metido en traslado (alerta corta).
    partes.push('decl ' + fHoras_(jorn.entradaDeclarada));
  }
  if (jorn.contaminadas > 0) {
    partes.push(jorn.contaminadas + ' contam');
  }
  if (jorn.pctEntrada != null && jorn.pctEntrada >= 0.5) {
    partes.push(Math.round(jorn.pctEntrada * 100) + '% ent');
  }
  return partes.join(', ');
}

/**
 * Arma el asunto del resumen diario (prefijos + KPIs + 1º del ranking t2).
 * Separado del envío para poder probarlo y truncarlo con una sola regla.
 */
function construirAsuntoResumen_(m, venc, prefijo) {
  m = m || {};
  let asunto = String(prefijo || '') + 'Inspecciones · ' + (m.totPend || 0) +
    ' pendientes, ' + (venc || 0) + ' vencidas';
  if ((m.totAtrapadaT2 || 0) > 0) {
    asunto += ', ' + m.totAtrapadaT2 + ' atrapadas t2';
    const prio = rankingPrioridadT2_(m.resumen, CFG.slaDias);
    if (prio.total > 0) asunto += ', sc ' + prio.total;
    if (prio.top) {
      asunto += ' · 1º ' + String(prio.top.parque).slice(0, 28);
    }
  }
  // KPI compacto: parques con viento + t2 a la vez (si hay).
  if (m.nDoblePresion > 0) {
    asunto += ', ' + m.nDoblePresion + ' doble';
  }
  // Cobertura Zoomable (si hay base suficiente).
  if ((m.totWtg || 0) > 0 && m.totZoom != null) {
    const pctZ = Math.round((m.totZoom / m.totWtg) * 100);
    asunto += ', ' + pctZ + '% zoom';
  }
  // Entrada al parque / traslados (si hay descomposición de jornada).
  const kpiJ = kpiJornadaAsunto_(m.jorn);
  if (kpiJ) asunto += ' · ' + kpiJ;
  const max = CFG.maxAsunto != null ? CFG.maxAsunto : 100;
  return truncarAsuntoCorreo_(asunto, max);
}

/** Devuelve minutos. Acepta un Date de duración, "4:25", "31:05:00" o un número. */
function aMinutos_(v) {
  if (v instanceof Date && !isNaN(v)) return v.getHours() * 60 + v.getMinutes();
  const s = String(v == null ? '' : v).trim();
  if (!s || s === '-') return 0;
  const m = s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (m) return (+m[1]) * 60 + (+m[2]);
  const n = parseFloat(s.replace(',', '.'));
  return isFinite(n) ? n : 0;
}

/**
 * Minutos si hay valor usable; null si la celda está vacía o no se puede leer.
 * Sirve para no tratar "sin columna / sin dato" como cero de traslado.
 */
function aMinutosONull_(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date && !isNaN(v)) return v.getHours() * 60 + v.getMinutes();
  const s = String(v).trim();
  if (!s || s === '-') return null;
  const m = s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (m) return (+m[1]) * 60 + (+m[2]);
  const n = parseFloat(s.replace(',', '.'));
  return isFinite(n) ? n : null;
}

/** Hora del día en minutos desde medianoche, o null. */
function aHora_(v) {
  if (v instanceof Date && !isNaN(v)) return v.getHours() * 60 + v.getMinutes();
  const m = String(v == null ? '' : v).trim().match(/^(\d{1,2})[:.](\d{2})/);
  if (!m) return null;
  const h = +m[1], mm = +m[2];
  if (h > 23 || mm > 59) return null;
  return h * 60 + mm;
}

function mediana_(arr) {
  if (!arr || !arr.length) return null;
  const a = arr.slice().sort(function (x, y) { return x - y; });
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
}

/**
 * Duración de campaña residual a partir del ritmo observado.
 * Misma fórmula que el tablero: arranque lento + régimen + tasa de jornadas
 * perdidas. Devuelve un rango (optimista / productivas / calendario / pesimista).
 */
function estimarCampana_(n, ritmo) {
  if (!ritmo || !n || n <= 0) return null;
  const ramp = 3;
  let hechas = 0, dias = 0;
  const ini = Math.max(0.25, ritmo.inicial || ritmo.global || 1);
  const reg = Math.max(0.25, ritmo.regimen || ritmo.global || 1);
  while (hechas < n && dias < 400) {
    hechas += (dias < ramp) ? ini : reg;
    dias++;
  }
  const productivas = dias;
  const tasa = (ritmo.tasaPerdida != null && ritmo.tasaPerdida < 0.9)
    ? ritmo.tasaPerdida : 0;
  const calendario = tasa > 0
    ? Math.ceil(productivas / (1 - tasa))
    : productivas;
  const mejor = Math.max(0.25, ritmo.mejor || reg);
  const optimista = Math.ceil(n / mejor);
  const pesimista = Math.ceil(n / ini / Math.max(0.1, 1 - tasa));
  return {
    productivas: productivas,
    calendario: calendario,
    optimista: optimista,
    pesimista: pesimista
  };
}

/**
 * Cola residual por parque (pendientes × ritmo). Paridad con el tablero.
 */
function estimarCampanaPorParques_(resumen, ritmo) {
  if (!ritmo || !resumen || !resumen.length) return [];
  const out = [];
  for (let i = 0; i < resumen.length; i++) {
    const r = resumen[i];
    const n = Math.max(0, Math.round(+(r.pend != null ? r.pend : 0) || 0));
    if (!n) continue;
    const e = estimarCampana_(n, ritmo);
    if (!e) continue;
    out.push({
      parque: r.parque || '',
      pendientes: n,
      productivas: e.productivas,
      calendario: e.calendario,
      optimista: e.optimista,
      pesimista: e.pesimista
    });
  }
  out.sort(function (a, b) {
    return b.calendario - a.calendario || b.pendientes - a.pendientes;
  });
  return out;
}

/**
 * TSV de estimación (global cola + por parque). Para pegar en Sheets desde el correo.
 */
function tsvEstimacionCampana_(totPend, ritmo, resumen) {
  const cab = 'ambito\tparque\tpendientes\tritmo_inicial\tritmo_regimen\tmejor_dia\ttasa_perdida\tproductivas_d\tcalendario_d\toptimista_d\tpesimista_d';
  if (!ritmo) return cab + '\n';
  const lineas = [cab];
  const rnd = function (x, d) {
    if (x == null || !isFinite(+x)) return '';
    const p = Math.pow(10, d == null ? 2 : d);
    return Math.round(+x * p) / p;
  };
  const n = Math.max(0, Math.round(+totPend || 0));
  const e = n ? (ritmo.estimacion || estimarCampana_(n, ritmo)) : null;
  if (e) {
    lineas.push([
      'global', '', n,
      rnd(ritmo.inicial), rnd(ritmo.regimen),
      ritmo.mejor != null ? ritmo.mejor : '',
      rnd(ritmo.tasaPerdida, 3),
      e.productivas, e.calendario, e.optimista, e.pesimista
    ].join('\t'));
  }
  const por = estimarCampanaPorParques_(resumen, ritmo);
  for (let i = 0; i < por.length; i++) {
    const p = por[i];
    lineas.push([
      'parque', p.parque, p.pendientes,
      rnd(ritmo.inicial), rnd(ritmo.regimen),
      ritmo.mejor != null ? ritmo.mejor : '',
      rnd(ritmo.tasaPerdida, 3),
      p.productivas, p.calendario, p.optimista, p.pesimista
    ].join('\t'));
  }
  return lineas.join('\n') + '\n';
}

function dias_(a, b) { return Math.round((b - a) / DIA_MS); }

function fFecha_(d) {
  return d ? Utilities.formatDate(d, CFG.zona, 'dd/MM/yyyy') : '';
}

function fHoras_(min) {
  if (!min) return '0:00';
  const h = Math.floor(min / 60), mm = Math.round(min % 60);
  return h + ':' + (mm < 10 ? '0' : '') + mm;
}

/** Clave de agrupación de parque: tolera mayúsculas, tildes y espacios de más,
    pero conserva los dígitos para no fundir "Genoveva1" con "Genoveva2". */
function claveParque_(s) {
  return String(s == null ? '' : s)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]+/g, '');
}

/* ═══════════════════════════════════════════════════════════════════
   CATÁLOGO DE CAUSAS
   ═══════════════════════════════════════════════════════════════════ */

const CAUSAS = [
  ['VIENTO_BAJO',        /\bbajo\s*viento|\bviento\s*bajo|falta\s*de\s*viento|sin\s*viento/i, 'Viento bajo'],
  ['TORMENTA_ELECTRICA', /tormenta/i,                                                          'Tormenta eléctrica'],
  ['VIENTO_ALTO',        /viento\s*alto|alto\s*viento|r[aá]faga|\bviento\b/i,                  'Viento alto'],
  ['NIEBLA',             /niebla|neblina|visibilidad/i,                                        'Niebla'],
  ['LLUVIA',             /lluvia|llovi|precipitaci|granizo|nieve/i,                            'Lluvia'],
  ['ELEVADOR',           /elevador|ascensor|gu[ií]a\s*del/i,                                   'Elevador'],
  ['CAPACITACION_GWO',   /\bgwo\b/i,                                                           'Capacitación GWO'],
  ['CAPACITACION_OTRA',  /curso|capacitaci|manejo\s*defensivo|inducci|entrenamiento/i,         'Otra capacitación'],
  ['ACREDITACION',       /acreditaci|habilitaci|credencial/i,                                  'Acreditación'],
  ['CLIENTE',            /por\s*cliente|standby\s*cliente|\bcliente\b/i,                       'Cliente'],
  ['FALLA_EQUIPO',       /drone|dron|bater[ií]a|c[aá]mara|falla\s*t[eé]cnica/i,                'Falla de equipo propio'],
  ['SERVICE_TERCERO',    /service|bloqueo\s*hidr/i,                                            'Service de terceros'],
  ['CANCELADA',          /se\s*cancelo|cancelad|suspendid/i,                                   'Inspección cancelada']
];

/** Las tres planificables. Separarlas del clima es lo que vuelve accionable el dato. */
const PLANIFICABLES = ['CAPACITACION_GWO', 'CAPACITACION_OTRA', 'ACREDITACION'];

function clasificar_(txt) {
  const s = String(txt || '');
  if (!s.trim()) return null;
  for (let i = 0; i < CAUSAS.length; i++) if (CAUSAS[i][1].test(s)) return CAUSAS[i][0];
  return 'OTRO';
}

/** "09:00HS A 11:30HS" → 150 minutos. */
function minutosDelTexto_(txt) {
  const re = /(\d{1,2})[:.](\d{2})\s*(?:HS|HRS|H)?\s*(?:A|-|HASTA)\s*(\d{1,2})[:.](\d{2})/gi;
  let tot = 0, m;
  while ((m = re.exec(String(txt || ''))) !== null) {
    let ini = (+m[1]) * 60 + (+m[2]), fin = (+m[3]) * 60 + (+m[4]);
    if (fin < ini) fin += 1440;
    const d = fin - ini;
    if (d > 0 && d <= 960) tot += d;
  }
  return tot;
}

/* ═══════════════════════════════════════════════════════════════════
   LECTURA
   ═══════════════════════════════════════════════════════════════════ */

const RE_RESUMEN = /^(total|totales|resumen|promedio|prom\.?|subtotal|suma|general)\b/i;

function leerDetalle_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(CFG.hojaDetalle);
  if (!hoja) {
    throw new Error('No existe la hoja "' + CFG.hojaDetalle +
      '". Corrige CFG.hojaDetalle al principio del script.');
  }

  const datos = hoja.getDataRange().getValues();
  if (datos.length < 2) throw new Error('La hoja "' + CFG.hojaDetalle + '" no tiene datos.');

  // El encabezado es la primera fila con más celdas llenas: tolera títulos arriba.
  let iEnc = 0, mejor = -1;
  for (let i = 0; i < Math.min(8, datos.length); i++) {
    let n = 0;
    for (let j = 0; j < datos[i].length; j++) if (String(datos[i][j]).trim()) n++;
    if (n > mejor) { mejor = n; iEnc = i; }
  }

  const encabezados = datos[iEnc].map(function (h) { return String(h).trim(); });
  const mapa = mapearColumnas_(encabezados);

  if (mapa.parque == null || mapa.wtg == null) {
    throw new Error('No se reconocieron las columnas de parque y turbina. ' +
      'Encabezados encontrados: ' + encabezados.filter(String).join(' · '));
  }

  const filas = [];
  const resumen = [];

  for (let i = iEnc + 1; i < datos.length; i++) {
    const r = datos[i];
    const nFila = i + 1;                                   // número real en la planilla
    const get = function (c) { return mapa[c] == null ? '' : r[mapa[c]]; };

    const parque = String(get('parque')).trim().replace(/\s+/g, ' ');
    const wtgRaw = String(get('wtg')).trim();

    // Se mira la fila ENTERA, no solo las columnas mapeadas: la etiqueta "Total"
    // suele caer en una columna que no se mapeó, y ahí se perdería en silencio.
    let primero = '';
    for (let c = 0; c < r.length; c++) {
      const v = String(r[c]).trim();
      if (v) { primero = v; break; }
    }
    if (RE_RESUMEN.test(parque) || RE_RESUMEN.test(wtgRaw) || RE_RESUMEN.test(primero)) {
      resumen.push({ nFila: nFila, texto: parque || wtgRaw || primero });
      continue;
    }

    if (!parque && !wtgRaw) continue;

    let fecha = aFecha_(get('fecha'));
    if (!fecha && mapa.dia != null && mapa.mes != null) {
      const d = parseInt(get('dia'), 10), mo = parseInt(get('mes'), 10);
      const y = mapa.anio != null ? parseInt(get('anio'), 10) : new Date().getFullYear();
      if (d && mo) fecha = armar_(y, mo, d);
    }

    const obs = String(get('obs') || '').trim();
    let sb = aMinutos_(get('standby'));
    if (sb <= 0) sb = minutosDelTexto_(obs);

    const causaManual = String(get('causa') || '').trim();

    // Traslado e ingreso (STOP) solo si la columna existe: sin dato ≠ cero.
    const trasladoMin = mapa.traslado != null ? aMinutosONull_(get('traslado')) : null;
    const hIn = mapa.ingreso != null ? aHora_(get('ingreso')) : null;

    filas.push({
      nFila: nFila,
      parque: parque,
      claveParque: claveParque_(parque),
      wtg: normalizarWtg_(wtgRaw),
      wtgRaw: wtgRaw,
      fecha: fecha,
      zoomable: aFecha_(get('zoomable')),
      worker: mapa.worker != null ? aWorker_(get('worker')) : null,
      reporte: aFecha_(get('reporte')),
      standbyMin: sb,
      trasladoMin: trasladoMin,
      hIn: hIn,
      obs: obs,
      causa: causaManual || clasificar_(obs),
      equipo: String(get('equipo') || '').trim()
    });
  }

  return { filas: filas, resumen: resumen, encabezados: encabezados, mapa: mapa };
}

function normalizarWtg_(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s) return '';
  const m = s.match(/(\d{1,4})\s*$/);
  if (m) { const n = String(+m[1]); return 'WTG-' + (n.length < 2 ? '0' + n : n); }
  return s.toUpperCase().replace(/\s+/g, ' ');
}

/* ═══════════════════════════════════════════════════════════════════
   VALIDACIÓN
   ═══════════════════════════════════════════════════════════════════ */

function validar_(d) {
  const errs = [];
  const vistos = {};
  const H = hoy_();

  d.filas.forEach(function (f) {
    if (!f.parque) errs.push([f.nFila, 'error', 'SIN_PARQUE', 'Fila sin parque asignado']);
    if (!f.wtg)    errs.push([f.nFila, 'error', 'SIN_WTG',    'Fila sin identificador de turbina']);

    if (f.parque && f.wtg && f.fecha) {
      const clave = f.claveParque + '|' + f.wtg + '|' + f.fecha.getTime();
      if (vistos[clave]) {
        errs.push([f.nFila, 'error', 'DUPLICADO',
          'Idéntica a la fila ' + vistos[clave] + ' — ' + f.parque + ' · ' + f.wtg + ' · ' + fFecha_(f.fecha)]);
      } else vistos[clave] = f.nFila;
    }

    if (!f.fecha) {
      errs.push([f.nFila, 'aviso', 'FECHA_ILEGIBLE', f.parque + ' · ' + f.wtg]);
    } else if (f.fecha > H) {
      errs.push([f.nFila, 'aviso', 'FECHA_FUTURA', 'Inspección fechada el ' + fFecha_(f.fecha)]);
    }

    if (f.fecha && f.zoomable && f.zoomable < f.fecha) {
      errs.push([f.nFila, 'error', 'FECHAS_INVERTIDAS',
        'Subida el ' + fFecha_(f.zoomable) + ', anterior a la inspección del ' + fFecha_(f.fecha)]);
    }
    if (f.zoomable && f.reporte && f.reporte < f.zoomable) {
      errs.push([f.nFila, 'error', 'FECHAS_INVERTIDAS',
        'Reporte del ' + fFecha_(f.reporte) + ', anterior a la subida del ' + fFecha_(f.zoomable)]);
    }

    if (f.standbyMin > 0 && (!f.causa || f.causa === 'OTRO')) {
      errs.push([f.nFila, 'aviso', 'STANDBY_SIN_CAUSA',
        fHoras_(f.standbyMin) + ' h sin causa reconocible' + (f.obs ? ' — "' + f.obs.substring(0, 60) + '"' : '')]);
    }
    if (f.standbyMin > 960) {
      errs.push([f.nFila, 'aviso', 'STANDBY_IMPROBABLE', fHoras_(f.standbyMin) + ' h en un solo día']);
    }
  });

  // El standby es del día. Repetido en cada turbina, sumar la columna lo multiplica.
  const porDia = {};
  d.filas.forEach(function (f) {
    if (f.standbyMin <= 0 || !f.fecha || !f.parque) return;
    const k = f.claveParque + '|' + f.fecha.getTime() + '|' + Math.round(f.standbyMin);
    (porDia[k] = porDia[k] || []).push(f);
  });
  Object.keys(porDia).forEach(function (k) {
    const arr = porDia[k];
    if (arr.length > 1) {
      errs.push([arr[0].nFila, 'aviso', 'STANDBY_REPETIDO',
        fHoras_(arr[0].standbyMin) + ' h repetidas en ' + arr.length + ' filas de ' +
        arr[0].parque + ' el ' + fFecha_(arr[0].fecha) +
        ' — sumar la columna las cuenta ' + arr.length + ' veces']);
    }
  });

  // Un mismo parque escrito de varias formas se convierte en dos parques distintos.
  const grafias = {};
  d.filas.forEach(function (f) {
    if (!f.parque) return;
    (grafias[f.claveParque] = grafias[f.claveParque] || {})[f.parque] = true;
  });
  Object.keys(grafias).forEach(function (k) {
    const formas = Object.keys(grafias[k]);
    if (formas.length > 1) {
      errs.push([0, 'aviso', 'PARQUE_MULTIPLE_GRAFIA',
        'El mismo parque aparece escrito de ' + formas.length + ' formas: ' + formas.join(' · ')]);
    }
  });

  d.resumen.forEach(function (r) {
    errs.push([r.nFila, 'info', 'FILA_RESUMEN',
      '"' + r.texto + '" — fila de resumen dentro del rango de datos. Causa típica del doble conteo.']);
  });

  const orden = { error: 3, aviso: 2, info: 1 };
  errs.sort(function (a, b) { return (orden[b[1]] - orden[a[1]]) || (a[0] - b[0]); });
  return errs;
}

/* ═══════════════════════════════════════════════════════════════════
   MÉTRICAS
   ═══════════════════════════════════════════════════════════════════ */

function calcular_(d) {
  const H = hoy_();
  const parques = {};

  d.filas.forEach(function (f) {
    if (!f.parque || !f.wtg) return;
    const p = parques[f.claveParque] = parques[f.claveParque] ||
      { nombre: f.parque, turbinas: {}, standbyPorDia: {}, eventos: 0 };
    p.eventos++;
    const prev = p.turbinas[f.wtg];
    if (!prev || (f.fecha && (!prev.fecha || f.fecha > prev.fecha))) p.turbinas[f.wtg] = f;
    else if (prev && !prev.zoomable && f.zoomable) p.turbinas[f.wtg] = f;
    if (f.standbyMin > 0 && f.fecha) {
      const k = f.fecha.getTime();
      p.standbyPorDia[k] = Math.max(p.standbyPorDia[k] || 0, f.standbyMin);
    }
  });

  const buckets = [
    { etq: '0–3 días',  min: 0, max: 3, wtg: [] },
    { etq: '4–7 días',  min: 4, max: 7, wtg: [] },
    { etq: '8–' + (CFG.slaDias - 1) + ' días', min: 8, max: CFG.slaDias - 1, wtg: [] },
    { etq: CFG.slaDias + '+ días', min: CFG.slaDias, max: 1e9, wtg: [] }
  ];

  const resumen = [];
  let totWtg = 0, totZoom = 0, totPend = 0, totStandby = 0, planificable = 0;
  let totAtrapadaT2 = 0, totSinCaptura = 0;
  let tieneWorker = false;
  d.filas.forEach(function (f) {
    if (f.worker != null && f.worker !== false) tieneWorker = true;
  });

  Object.keys(parques).forEach(function (k) {
    const p = parques[k];
    const ts = Object.keys(p.turbinas).map(function (w) { return p.turbinas[w]; });
    const zoom = ts.filter(function (t) { return !!t.zoomable; }).length;
    let atrapada = 0, sinCaptura = 0;
    const diasAtrap = [];
    ts.forEach(function (t) {
      const est = estacionCadena_(t, tieneWorker);
      if (est === 'atrapada_t2') {
        atrapada++;
        if (t.fecha) diasAtrap.push(dias_(t.fecha, H));
      } else if (est === 'sin_captura') sinCaptura++;
    });
    const medDiasT2 = diasAtrap.length ? mediana_(diasAtrap) : null;

    ts.forEach(function (t) {
      if (t.zoomable || !t.fecha) return;
      const dd = dias_(t.fecha, H);
      const reg = { parque: p.nombre, wtg: t.wtg, fecha: t.fecha, dias: dd,
                    limite: new Date(t.fecha.getTime() + CFG.slaDias * DIA_MS),
                    estacion: estacionCadena_(t, tieneWorker) };
      for (let i = 0; i < buckets.length; i++) {
        if (dd >= buckets[i].min && dd <= buckets[i].max) { buckets[i].wtg.push(reg); break; }
      }
    });

    const sb = Object.keys(p.standbyPorDia)
      .reduce(function (a, k2) { return a + p.standbyPorDia[k2]; }, 0);

    resumen.push({ parque: p.nombre, total: ts.length, zoom: zoom,
                   pend: ts.length - zoom, atrapadaT2: atrapada, sinCaptura: sinCaptura,
                   medDiasT2: medDiasT2,
                   scoreT2: scoreDesatascarT2_(atrapada, medDiasT2, CFG.slaDias),
                   standbyMin: sb, eventos: p.eventos });
    totWtg += ts.length; totZoom += zoom; totPend += ts.length - zoom; totStandby += sb;
    totAtrapadaT2 += atrapada;
    totSinCaptura += sinCaptura;
  });

  // Standby planificable: la mitad de las jornadas perdidas suele ser capacitación.
  const contadas = {};
  d.filas.forEach(function (f) {
    if (f.standbyMin <= 0 || !f.fecha) return;
    const k = f.claveParque + '|' + f.fecha.getTime() + '|' + Math.round(f.standbyMin);
    if (contadas[k]) return;
    contadas[k] = true;
    if (PLANIFICABLES.indexOf(f.causa) >= 0) planificable += f.standbyMin;
  });

  /* Latencia por LOTE. Las turbinas suben juntas: varias comparten la misma
     fecha de plataforma. Restar por turbina suma los días de campaña, porque
     ninguna puede subir antes que el lote completo. */
  const lotesMap = {};
  d.filas.forEach(function (f) {
    if (!f.zoomable || !f.parque) return;
    const k = f.claveParque + '|' + f.zoomable.getTime();
    if (!lotesMap[k]) lotesMap[k] = { parque: f.parque, fecha: f.zoomable, wtg: {}, ultima: null, primera: null };
    const L = lotesMap[k];
    if (f.wtg) L.wtg[f.wtg] = true;
    if (f.fecha) {
      if (!L.ultima || f.fecha > L.ultima) L.ultima = f.fecha;
      if (!L.primera || f.fecha < L.primera) L.primera = f.fecha;
    }
  });
  const lotes = Object.keys(lotesMap).map(function (k) {
    const L = lotesMap[k];
    return {
      parque: L.parque, fecha: L.fecha, n: Object.keys(L.wtg).length,
      campana: (L.primera && L.ultima) ? dias_(L.primera, L.ultima) : null,
      latencia: L.ultima ? dias_(L.ultima, L.fecha) : null
    };
  }).sort(function (a, b) { return b.fecha - a.fecha; });

  /* Reinspección: la misma turbina con más de una fecha. Es trabajo real que el
     conteo de turbinas no refleja. */
  const fechasPorTurbina = {};
  d.filas.forEach(function (f) {
    if (!f.parque || !f.wtg || !f.fecha) return;
    const k = f.claveParque + '|' + f.wtg;
    (fechasPorTurbina[k] = fechasPorTurbina[k] || {})[f.fecha.getTime()] = true;
  });
  let reinspecciones = 0;
  Object.keys(fechasPorTurbina).forEach(function (k) {
    reinspecciones += Object.keys(fechasPorTurbina[k]).length - 1;
  });

  /* Descomposición de jornada (paridad con el tablero, H4/H5).
     La planilla calcula Traslado = llegada − inicio, así que el standby previo
     queda anotado como desplazamiento. El primer traslado del día es la entrada
     al parque; los siguientes son saltos entre máquinas. Si el primer traslado
     casi coincide con el standby del día, esa "entrada" era espera. */
  const jMap = {};
  d.filas.forEach(function (f) {
    if (!f.fecha || !f.parque) return;
    const k = f.claveParque + '|' + f.fecha.getTime();
    if (!jMap[k]) {
      jMap[k] = { parque: f.parque, fecha: f.fecha, evs: [], standby: 0 };
    }
    const j = jMap[k];
    j.evs.push(f);
    j.standby = Math.max(j.standby, f.standbyMin || 0);
  });

  const jornadas = [];
  Object.keys(jMap).forEach(function (k) {
    const j = jMap[k];
    const conIn = j.evs.filter(function (e) { return e.hIn != null; })
      .sort(function (a, b) { return a.hIn - b.hIn; });
    const conTras = j.evs.filter(function (e) {
      return e.trasladoMin != null && e.trasladoMin > 0;
    });
    if (!conIn.length && !conTras.length) return;

    const orden = conIn.length ? conIn : conTras;
    // Sin hora de ingreso: ordenar por traslado no es fiable; tomar el mayor
    // como "primero" solo si no hay ingreso — mejor el primero del array con
    // ingreso, o si solo hay traslados, el de mayor traslado (entrada típica).
    let primero = orden[0];
    if (!conIn.length && conTras.length) {
      primero = conTras.slice().sort(function (a, b) {
        return (b.trasladoMin || 0) - (a.trasladoMin || 0);
      })[0];
      // Resto = todos menos ese "primero" (entrada).
      const resto = conTras.filter(function (e) { return e !== primero; });
      const trasPrim = primero.trasladoMin;
      const trasResto = resto.reduce(function (a, e) { return a + (e.trasladoMin || 0); }, 0);
      const saltos = resto.length;
      const entradaReal = Math.max(0, trasPrim - j.standby);
      const contaminada = j.standby > 0 && Math.abs(trasPrim - j.standby) <= 30;
      jornadas.push({
        parque: j.parque, fecha: j.fecha, n: 0,
        trasPrim: trasPrim, trasResto: trasResto, saltos: saltos,
        entradaReal: entradaReal, standby: j.standby, contaminada: contaminada
      });
      return;
    }

    const trasPrim = primero && primero.trasladoMin != null ? primero.trasladoMin : null;
    const trasResto = orden.slice(1).reduce(function (a, e) {
      return a + (e.trasladoMin || 0);
    }, 0);
    const saltos = orden.slice(1).filter(function (e) {
      return e.trasladoMin != null && e.trasladoMin > 0;
    }).length;
    const entradaReal = trasPrim == null ? null : Math.max(0, trasPrim - j.standby);
    const contaminada = trasPrim != null && j.standby > 0 &&
      Math.abs(trasPrim - j.standby) <= 30;

    jornadas.push({
      parque: j.parque, fecha: j.fecha, n: conIn.length,
      trasPrim: trasPrim, trasResto: trasResto, saltos: saltos,
      entradaReal: entradaReal, standby: j.standby, contaminada: contaminada
    });
  });

  const conEntrada = jornadas.filter(function (j) { return j.entradaReal != null; });
  let jorn = null;
  if (conEntrada.length) {
    let sumEntrada = 0, sumSaltos = 0, nSaltos = 0, contaminadas = 0;
    for (let i = 0; i < jornadas.length; i++) {
      if (jornadas[i].entradaReal != null) sumEntrada += jornadas[i].entradaReal;
      sumSaltos += jornadas[i].trasResto || 0;
      nSaltos += jornadas[i].saltos || 0;
      if (jornadas[i].contaminada) contaminadas++;
    }
    jorn = {
      n: jornadas.length,
      entradaMediana: mediana_(conEntrada.map(function (j) { return j.entradaReal; })),
      entradaDeclarada: mediana_(conEntrada.map(function (j) { return j.trasPrim; })),
      saltoMedio: nSaltos ? Math.round(sumSaltos / nSaltos) : 0,
      pctEntrada: (sumEntrada + sumSaltos)
        ? sumEntrada / (sumEntrada + sumSaltos) : 0,
      contaminadas: contaminadas,
      sumEntrada: sumEntrada,
      sumSaltos: sumSaltos,
      nSaltos: nSaltos
    };
  }

  /* Ritmo observado en orden CRONOLÓGICO (no por productividad).
     Antes se partía la lista ordenada por conteo: el "arranque" salía
     artificialmente bajo. La mitad temporal del historial es la curva real. */
  const porDia = {};
  d.filas.forEach(function (f) {
    if (!f.fecha || !f.wtg || !f.parque) return;
    const k = f.claveParque + '|' + f.fecha.getTime();
    if (!porDia[k]) porDia[k] = { t: f.fecha.getTime(), wtg: {} };
    porDia[k].wtg[f.wtg] = true;
  });
  const jProd = Object.keys(porDia).map(function (k) {
    return { t: porDia[k].t, n: Object.keys(porDia[k].wtg).length };
  }).sort(function (a, b) { return a.t - b.t; });

  // Jornadas perdidas: standby del día sin ninguna turbina volada.
  const diasConVuelo = {};
  jProd.forEach(function (j) { diasConVuelo[j.t] = true; });
  const diasPerdidos = {};
  d.filas.forEach(function (f) {
    if (!f.fecha || !f.parque || !(f.standbyMin > 0)) return;
    const t = f.fecha.getTime();
    if (diasConVuelo[t]) return;
    // Sin WTG o con WTG pero el día no entró a jProd (sin wtg útil).
    if (!f.wtg) diasPerdidos[f.claveParque + '|' + t] = true;
  });
  // También: días del calendario entre primera y última jornada productiva
  // del mismo parque que no tienen vuelo y sí tienen standby anotado en filas
  // con WTG (espera total del día anotada en cada máquina — ya contada en jProd).
  // Nos quedamos con las jornadas sin vuelo explícitas.
  const nPerdidas = Object.keys(diasPerdidos).length;

  let ritmo = null;
  if (jProd.length >= 3) {
    const mitad = Math.floor(jProd.length / 2);
    let sumIni = 0, sumFin = 0, sum = 0, mejor = 0;
    for (let i = 0; i < jProd.length; i++) {
      sum += jProd[i].n;
      if (jProd[i].n > mejor) mejor = jProd[i].n;
      if (i < mitad) sumIni += jProd[i].n; else sumFin += jProd[i].n;
    }
    const regimen = (jProd.length - mitad) ? sumFin / (jProd.length - mitad) : sum / jProd.length;
    const inicial = mitad ? sumIni / mitad : regimen;
    const global = sum / jProd.length;
    const totalJ = jProd.length + nPerdidas;
    const tasaPerdida = totalJ ? nPerdidas / totalJ : 0;
    ritmo = {
      jornadas: jProd.length,
      perdidas: nPerdidas,
      global: global,
      inicial: inicial,
      regimen: regimen,
      mejor: mejor,
      tasaPerdida: tasaPerdida,
      // Días productivos para vaciar la cola al ritmo de régimen.
      diasCola: (totPend > 0 && regimen > 0) ? Math.ceil(totPend / regimen) : null
    };
    ritmo.estimacion = totPend > 0 ? estimarCampana_(totPend, ritmo) : null;
  }

  resumen.sort(function (a, b) { return b.pend - a.pend; });
  return { resumen: resumen, buckets: buckets, lotes: lotes,
           totWtg: totWtg, totZoom: totZoom, totPend: totPend,
           totAtrapadaT2: totAtrapadaT2, totSinCaptura: totSinCaptura, tieneWorker: tieneWorker,
           totStandby: totStandby, planificable: planificable,
           reinspecciones: reinspecciones, vuelos: totWtg + reinspecciones,
           ritmo: ritmo, jornadas: jornadas, jorn: jorn };
}

/* ═══════════════════════════════════════════════════════════════════
   SALIDA
   ═══════════════════════════════════════════════════════════════════ */

function hojaPropia_(nombre) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(nombre);
  if (!h) h = libro.insertSheet(nombre);
  h.clear();
  return h;
}

function validarAhora() {
  const d = leerDetalle_();
  const errs = validar_(d);
  const h = hojaPropia_(CFG.hojaErrores);

  h.getRange(1, 1, 1, 4).setValues([['Fila', 'Severidad', 'Tipo', 'Detalle']])
   .setFontWeight('bold').setBackground('#1f2933').setFontColor('#ffffff');

  if (errs.length) {
    h.getRange(2, 1, errs.length, 4).setValues(errs.map(function (e) {
      return [e[0] || '', e[1], e[2], e[3]];
    }));

    // El color se DERIVA del valor de la celda. Nunca al revés.
    const rango = h.getRange(2, 1, errs.length, 4);
    const reglas = [
      SpreadsheetApp.newConditionalFormatRule()
        .whenFormulaSatisfied('=$B2="error"').setBackground('#fce8e6').setRanges([rango]).build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenFormulaSatisfied('=$B2="aviso"').setBackground('#fef7e0').setRanges([rango]).build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenFormulaSatisfied('=$B2="info"').setBackground('#f1f3f4').setRanges([rango]).build()
    ];
    h.setConditionalFormatRules(reglas);
  } else {
    h.getRange(2, 1).setValue('Sin hallazgos.');
  }

  h.setFrozenRows(1);
  h.autoResizeColumns(1, 3);
  h.setColumnWidth(4, 620);

  const nErr = errs.filter(function (e) { return e[1] === 'error'; }).length;
  const nAvi = errs.filter(function (e) { return e[1] === 'aviso'; }).length;

  SpreadsheetApp.getActiveSpreadsheet().toast(
    nErr + ' errores · ' + nAvi + ' avisos · ' + d.filas.length + ' filas revisadas',
    'Revisión terminada', 8);

  return errs;
}

function construirResumen() {
  const d = leerDetalle_();
  const m = calcular_(d);
  const h = hojaPropia_(CFG.hojaResumen);
  const filas = [];
  const cols = 8;

  filas.push(['Resumen de inspecciones', '', '', '', '', '', '', '']);
  filas.push(['Actualizado', fFecha_(hoy_()), '', '', '', '', '', '']);
  filas.push(['', '', '', '', '', '', '', '']);
  filas.push(['Parque', 'Turbinas', 'En plataforma', 'Atrap. t2', 'Med. t2 (d)', 'Score t2', 'Pendientes', 'Standby']);

  // Ordenar por score t2 desc (prioridad de subida visible en la hoja).
  const orden = (m.resumen || []).slice().sort(function (a, b) {
    return (b.scoreT2 || 0) - (a.scoreT2 || 0) || (b.atrapadaT2 || 0) - (a.atrapadaT2 || 0);
  });
  orden.forEach(function (r) {
    filas.push([
      r.parque, r.total, r.zoom,
      r.atrapadaT2 || 0,
      r.medDiasT2 != null ? r.medDiasT2 : '',
      r.scoreT2 || 0,
      r.pend, fHoras_(r.standbyMin)
    ]);
  });
  filas.push([
    'TOTAL', m.totWtg, m.totZoom, m.totAtrapadaT2 || 0, '', '',
    m.totPend, fHoras_(m.totStandby)
  ]);

  // Bloque compacto: solo parques con atrapadas, orden de desatasco.
  const prio = orden.filter(function (r) { return (r.atrapadaT2 || 0) > 0; });
  if (prio.length) {
    filas.push(['', '', '', '', '', '', '', '']);
    filas.push(['Prioridad de subida (t2)', '', '', '', '', '', '', '']);
    filas.push(['#', 'Parque', 'Atrapadas', 'Med. días', 'Score', '', '', '']);
    prio.slice(0, 20).forEach(function (r, i) {
      filas.push([
        i + 1, r.parque, r.atrapadaT2 || 0,
        r.medDiasT2 != null ? r.medDiasT2 : '',
        r.scoreT2 || 0, '', '', ''
      ]);
    });
  }

  filas.push(['', '', '', '', '', '', '', '']);
  filas.push(['Antigüedad de lo pendiente', '', '', '', '', '', '', '']);
  filas.push(['Tramo', 'Turbinas', 'Parques', '', '', '', '', '']);
  m.buckets.forEach(function (b) {
    const ps = {};
    b.wtg.forEach(function (x) { ps[x.parque] = true; });
    filas.push([b.etq, b.wtg.length, Object.keys(ps).join(', '), '', '', '', '', '']);
  });

  const venc = m.buckets[3].wtg.concat(m.buckets[2].wtg)
    .sort(function (a, b) { return b.dias - a.dias; });

  if (venc.length) {
    filas.push(['', '', '', '', '', '', '', '']);
    filas.push(['Turbinas más atrasadas', '', '', '', '', '', '', '']);
    filas.push(['Parque', 'Turbina', 'Inspeccionada', 'Días', 'Vence', '', '', '']);
    venc.slice(0, 40).forEach(function (x) {
      filas.push([x.parque, x.wtg, fFecha_(x.fecha), x.dias, fFecha_(x.limite), '', '', '']);
    });
  }

  // Asegurar filas de 8 columnas.
  filas.forEach(function (row) {
    while (row.length < cols) row.push('');
  });

  h.clear();
  h.getRange(1, 1, filas.length, cols).setValues(filas);
  h.getRange(1, 1).setFontSize(14).setFontWeight('bold');
  h.getRange(4, 1, 1, cols).setFontWeight('bold').setBackground('#1f2933').setFontColor('#ffffff');
  h.autoResizeColumns(1, cols);

  SpreadsheetApp.getActiveSpreadsheet().toast(
    m.totPend + ' pendientes · ' + (m.totAtrapadaT2 || 0) + ' atrapadas t2 · ' +
    m.buckets[3].wtg.length + ' vencidas', 'Resumen listo', 8);

  return m;
}

/* ═══════════════════════════════════════════════════════════════════
   CORREO
   ═══════════════════════════════════════════════════════════════════ */

function enviarResumen() {
  const d = leerDetalle_();
  const errs = validar_(d);
  const m = calcular_(d);
  // Doble presión: atrapadas t2 + standby por viento en el mismo parque.
  const dobP = contarDoblePresion_(d.filas, m.resumen);
  m.nDoblePresion = dobP.n;
  m.doblesPresion = dobP.dobles;

  const destinos = CFG.destinatarios.length
    ? CFG.destinatarios : [Session.getEffectiveUser().getEmail()];

  const nErr = errs.filter(function (e) { return e[1] === 'error'; }).length;
  const venc = m.buckets[3].wtg.length;
  const porVencer = m.buckets[2].wtg.length;

  const urgentes = m.buckets[3].wtg.concat(m.buckets[2].wtg)
    .sort(function (a, b) { return b.dias - a.dias; }).slice(0, 15);

  const css = 'font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;color:#1f2933';
  const th = 'style="text-align:left;padding:6px 10px;background:#1f2933;color:#fff;' +
             'font-size:11px;letter-spacing:.06em;text-transform:uppercase"';
  const td = 'style="padding:6px 10px;border-bottom:1px solid #e4e7eb"';

  let html = '<div style="' + css + ';max-width:680px">';
  html += '<h2 style="margin:0 0 4px;font-size:18px">Inspecciones · ' + fFecha_(hoy_()) + '</h2>';
  html += '<p style="margin:0 0 18px;color:#616e7c;font-size:13px">' +
          d.filas.length + ' filas revisadas · ' + m.totWtg + ' turbinas</p>';

  const prioHead = rankingPrioridadT2_(m.resumen, CFG.slaDias);
  html += '<table style="border-collapse:collapse;width:100%;margin-bottom:12px">';
  html += '<tr>' +
    ['Pendientes', 'Vencidas', 'Atrapadas t2', 'Score t2', 'Reinspecciones', 'Errores']
      .map(function (t) { return '<th ' + th + '>' + t + '</th>'; }).join('') + '</tr>';
  html += '<tr>' +
    [m.totPend, venc, m.totAtrapadaT2 || 0, prioHead.total || 0, m.reinspecciones, nErr].map(function (v, i) {
      const rojo = (i === 1 && venc) || (i === 2 && (m.totAtrapadaT2 || 0) > 0) || (i === 5 && nErr);
      return '<td ' + td + ' style="padding:10px;font-size:22px;font-weight:600;' +
             (rojo ? 'color:#c0392b' : '') + '">' + v + '</td>';
    }).join('') + '</tr></table>';
  if (prioHead.top) {
    html += '<p style="margin:0 0 8px;font-size:13px;color:#616e7c">' +
            'Prioridad de subida #1: <b>' + prioHead.top.parque + '</b> · ' +
            prioHead.top.atrapadaT2 + ' atrapadas · sc ' + prioHead.top.score +
            (prioHead.list.length > 1 ? ' · ' + prioHead.list.length + ' parques con hueco t2' : '') +
            (porVencer ? ' · ' + porVencer + ' por vencer' : '') +
            '.</p>';
    // Bloque TSV: quien solo lee el correo puede pegarlo en Sheets y
    // compararlo la semana siguiente con «Comparar con .tsv» del tablero.
    const tsvRank = tsvRankingT2_(m.resumen, CFG.slaDias);
    html += '<p style="margin:0 0 4px;font-size:12px;color:#9aa5b1">' +
            'Ranking t2 (TSV, sin personas — copiar y pegar en Sheets):</p>';
    html += '<pre style="margin:0 0 16px;padding:10px 12px;background:#f5f7fa;' +
            'border:1px solid #e4e7eb;border-radius:3px;font-size:11px;' +
            'font-family:ui-monospace,Consolas,monospace;white-space:pre;overflow:auto">' +
            tsvRank.replace(/</g, '&lt;') + '</pre>';
    // Diff vs último correo (PropertiesService): qué parque empeoró desde ayer/semana.
    const fechaSnap = Utilities.formatDate(hoy_(), CFG.zona, 'yyyy-MM-dd');
    const blkDiff = bloqueDiffRankingCorreo_(m.resumen, CFG.slaDias, fechaSnap);
    if (blkDiff.html) html += blkDiff.html;
    // Se guarda al final del envío (ver guardarSnapshotRankingT2_ más abajo).
    m._snapRankT2 = blkDiff.pack;
  }

  if (m.nDoblePresion > 0) {
    html += '<p style="margin:0 0 16px;padding:10px 14px;background:#fff8e6;' +
            'border-left:3px solid #946200;font-size:13px">' +
            '<b>' + m.nDoblePresion + ' parque(s) en doble presión</b> (atrapadas t2 y standby por viento). ' +
            'La cola de subida compite con ventanas de vuelo perdidas: ' +
            m.doblesPresion.slice(0, 5).map(function (x) {
              return x.parque + ' (' + x.atrapadaT2 + ' atr · ' +
                fHoras_(x.standbyVientoMin) + ' h viento' +
                (x.scoreDoble != null ? ' · sc ' + x.scoreDoble : '') + ')';
            }).join(' · ') +
            (m.doblesPresion.length > 5 ? '…' : '') + '.</p>';
  }
  // Diff nDoble vs correo anterior (PropertiesService).
  const uSubN = CFG.umbralSubidaNDoble != null ? CFG.umbralSubidaNDoble : 2;
  const difNDob = diffNDobleSnapshot_(m.nDoblePresion || 0, uSubN);
  m._difNDoble = difNDob;
  html += htmlDiffNDobleCorreo_(difNDob);
  // Diff ranking doble por parque vs correo anterior.
  const fechaDob = Utilities.formatDate(hoy_(), CFG.zona, 'yyyy-MM-dd');
  const blkDob = bloqueDiffRankingDobleCorreo_(m.doblesPresion || [], fechaDob);
  m._snapRankDoble = blkDob.pack;
  if (blkDob.html) html += blkDob.html;

  if (urgentes.length) {
    html += '<h3 style="font-size:14px;margin:0 0 8px">Lo que vence primero</h3>';
    html += '<table style="border-collapse:collapse;width:100%;margin-bottom:20px">';
    html += '<tr>' + ['Parque', 'Turbina', 'Inspeccionada', 'Días', 'Vence']
      .map(function (t) { return '<th ' + th + '>' + t + '</th>'; }).join('') + '</tr>';
    urgentes.forEach(function (x) {
      const rojo = x.dias >= CFG.slaDias;
      html += '<tr>' +
        '<td ' + td + '>' + x.parque + '</td>' +
        '<td ' + td + '>' + x.wtg + '</td>' +
        '<td ' + td + '>' + fFecha_(x.fecha) + '</td>' +
        '<td ' + td + ' style="padding:6px 10px;font-weight:600;' +
          (rojo ? 'color:#c0392b' : 'color:#946200') + '">' + x.dias + '</td>' +
        '<td ' + td + '>' + fFecha_(x.limite) + '</td></tr>';
    });
    html += '</table>';
  }

  if (m.lotes.length) {
    html += '<h3 style="font-size:14px;margin:0 0 4px">Latencia de subida, por lote</h3>';
    html += '<p style="margin:0 0 8px;color:#616e7c;font-size:12px">' +
            'Desde la última inspección incluida en el lote, no desde cada turbina: ' +
            'restar por turbina suma los días de campaña, que no son tiempo de subida.</p>';
    html += '<table style="border-collapse:collapse;width:100%;margin-bottom:20px"><tr>' +
      ['Parque', 'Subido el', 'Turbinas', 'Campaña', 'Latencia real', 'Lectura por turbina']
        .map(function (t) { return '<th ' + th + '>' + t + '</th>'; }).join('') + '</tr>';
    m.lotes.slice(0, 10).forEach(function (l) {
      const malo = l.latencia != null && l.latencia > CFG.slaDias;
      html += '<tr>' +
        '<td ' + td + '>' + l.parque + '</td>' +
        '<td ' + td + '>' + fFecha_(l.fecha) + '</td>' +
        '<td ' + td + '>' + l.n + '</td>' +
        '<td ' + td + '>' + (l.campana == null ? '—' : l.campana + ' d') + '</td>' +
        '<td ' + td + ' style="padding:6px 10px;font-weight:600;' + (malo ? 'color:#c0392b' : '') + '">' +
          (l.latencia == null ? '—' : l.latencia + ' d') + '</td>' +
        '<td ' + td + ' style="color:#9aa5b1">' +
          ((l.campana != null && l.latencia != null) ? (l.campana + l.latencia) + ' d' : '—') + '</td></tr>';
    });
    html += '</table>';
  }

  if (m.reinspecciones > 0) {
    html += '<p style="margin:0 0 18px;padding:10px 14px;background:#f5f7fa;' +
            'border-left:3px solid #946200;font-size:13px">' +
            '<b>' + m.reinspecciones + ' reinspección(es)</b>, es decir ' +
            Math.round(m.reinspecciones / Math.max(1, m.totWtg) * 100) + '% de las turbinas volado dos veces. ' +
            'Los vuelos reales son <b>' + m.vuelos + '</b>, no ' + m.totWtg + '. ' +
            'Cualquier promedio que divida por turbinas y no por vuelos subestima el trabajo hecho.</p>';
  }

  /* Hueco t2: capturadas / inspeccionadas sin Zoomable (atasco real de la cadena). */
  if (m.totAtrapadaT2 > 0 || m.totSinCaptura > 0) {
    // Misma fórmula que el tablero (scoreDesatascarT2_).
    const topHueco = (m.resumen || [])
      .filter(function (r) { return r.atrapadaT2 > 0; })
      .map(function (r) {
        const med = r.medDiasT2 != null ? r.medDiasT2 : 0;
        const sc = r.scoreT2 != null ? r.scoreT2 : scoreDesatascarT2_(r.atrapadaT2, med, CFG.slaDias);
        return { parque: r.parque, n: r.atrapadaT2, med: med, score: sc };
      })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 6)
      .map(function (r) {
        return r.parque + ' ' + r.n +
          (r.med ? ' (med. ' + r.med + ' d · sc ' + r.score + ')' : ' (sc ' + r.score + ')');
      })
      .join(' · ');
    const pctT2 = m.totWtg ? Math.round(m.totAtrapadaT2 / m.totWtg * 100) : 0;
    html += '<p style="margin:0 0 18px;padding:10px 14px;background:#fdecea;' +
            'border-left:3px solid #c0392b;font-size:13px">' +
            '<b>Hueco captura → plataforma (t2): ' + m.totAtrapadaT2 + ' turbina(s)</b>' +
            ' (' + pctT2 + '% del parque)' +
            (m.tieneWorker
              ? ' con rastro en Worker sin Zoomable.'
              : ' inspeccionadas sin Zoomable (sin columna Worker: se usa la fecha de inspección).') +
            (m.totSinCaptura
              ? ' Además ' + m.totSinCaptura + ' inspeccionada(s) sin app de captura.'
              : '') +
            ' Eso no se arregla volando otra vez: hay que subir lo capturado.' +
            (topHueco ? ' Prioridad: ' + topHueco + '.' : '') +
            '</p>';
  }

  if (m.planificable > 0) {
    html += '<p style="margin:0 0 18px;padding:10px 14px;background:#f5f7fa;' +
            'border-left:3px solid #946200;font-size:13px">' +
            '<b>' + fHoras_(m.planificable) + ' h</b> de standby por capacitación o acreditación, ' +
            'sobre ' + fHoras_(m.totStandby) + ' h totales. ' +
            'El clima no se negocia; esas horas sí se agendan.</p>';
  }

  if (m.ritmo && m.ritmo.diasCola != null) {
    html += '<h3 style="font-size:14px;margin:0 0 4px">Ritmo y cola pendiente</h3>';
    html += '<p style="margin:0 0 8px;color:#616e7c;font-size:12px">' +
            'Turbinas por jornada productiva en orden cronológico (primera mitad = arranque, ' +
            'segunda = régimen). No es un supuesto de manual.</p>';
    html += '<table style="border-collapse:collapse;width:100%;margin-bottom:12px"><tr>' +
      ['Jornadas', 'Arranque', 'Régimen', 'Mejor día', 'Cola (régimen)']
        .map(function (t) { return '<th ' + th + '>' + t + '</th>'; }).join('') + '</tr>';
    html += '<tr>' +
      '<td ' + td + '>' + m.ritmo.jornadas +
        (m.ritmo.perdidas ? ' <span style="color:#9aa5b1">(+' + m.ritmo.perdidas + ' perd.)</span>' : '') +
      '</td>' +
      '<td ' + td + '>' + m.ritmo.inicial.toFixed(1) + ' WTG/día</td>' +
      '<td ' + td + '>' + m.ritmo.regimen.toFixed(1) + ' WTG/día</td>' +
      '<td ' + td + '>' + m.ritmo.mejor + '</td>' +
      '<td ' + td + ' style="padding:6px 10px;font-weight:600">' +
        (m.totPend ? ('~' + m.ritmo.diasCola + ' d productivos (' + m.totPend + ' pend.)') : '—') +
      '</td></tr></table>';

    if (m.ritmo.estimacion && m.totPend) {
      const e = m.ritmo.estimacion;
      html += '<h3 style="font-size:14px;margin:0 0 4px">Cuánto falta para vaciar la cola</h3>';
      html += '<p style="margin:0 0 8px;color:#616e7c;font-size:12px">' +
              'Estimación con el ritmo que este equipo ya demostró: arranque lento los primeros días, ' +
              'luego régimen' +
              (m.ritmo.tasaPerdida > 0
                ? (', y ' + Math.round(m.ritmo.tasaPerdida * 100) + '% de jornadas perdidas históricas')
                : '') +
              '. Es un rango, no una promesa.</p>';
      html += '<table style="border-collapse:collapse;width:100%;margin-bottom:12px"><tr>' +
        ['Mejor caso', 'Días productivos', 'Con clima/pérdidas', 'Peor caso']
          .map(function (t) { return '<th ' + th + '>' + t + '</th>'; }).join('') + '</tr>';
      html += '<tr>' +
        '<td ' + td + '>' + e.optimista + ' d</td>' +
        '<td ' + td + ' style="padding:6px 10px;font-weight:600">' + e.productivas + ' d</td>' +
        '<td ' + td + ' style="padding:6px 10px;font-weight:600">' + e.calendario + ' d</td>' +
        '<td ' + td + '>' + e.pesimista + ' d</td>' +
        '</tr></table>';
      html += '<p style="margin:0 0 12px;color:#9aa5b1;font-size:12px">' +
              'Mejor caso = todo al ritmo del mejor día. Peor caso = todo al ritmo de arranque' +
              (m.ritmo.tasaPerdida > 0 ? ' con la tasa de pérdida histórica' : '') +
              '. Los ' + e.calendario + ' d de calendario ya meten jornadas no productivas.</p>';
      // TSV copiable: global + por parque (cola residual).
      const tsvCamp = tsvEstimacionCampana_(m.totPend, m.ritmo, m.resumen);
      if (tsvCamp && tsvCamp.indexOf('\n') > 0) {
        html += '<p style="margin:0 0 4px;font-size:12px;color:#616e7c"><b>Estimación (TSV)</b> — pegar en Sheets</p>';
        html += '<pre style="margin:0 0 18px;padding:10px 12px;background:#f5f7fa;border:1px solid #e4e7eb;' +
                'font-size:11px;overflow:auto;max-height:180px;white-space:pre">' +
                tsvCamp.replace(/</g, '&lt;') + '</pre>';
      }
    } else {
      html += '<p style="margin:0 0 18px;color:#9aa5b1;font-size:12px">' +
              'Son días productivos, no de calendario: falta sumar clima y jornadas de capacitación.</p>';
    }
  }

  /* Entrada al parque vs saltos. El primer traslado del día concentra el acceso;
     el standby metido en Traslado contamina cualquier lectura logística. */
  if (m.jorn) {
    const j = m.jorn;
    html += '<h3 style="font-size:14px;margin:0 0 4px">Entrada al parque y traslados</h3>';
    html += '<p style="margin:0 0 8px;color:#616e7c;font-size:12px">' +
            'La planilla calcula <code>Traslado = llegada − inicio</code>: la espera previa ' +
            'queda anotada como desplazamiento. Aquí se separan entrada (primer traslado del día, ' +
            'ya sin standby) y saltos entre turbinas.</p>';
    html += '<table style="border-collapse:collapse;width:100%;margin-bottom:12px"><tr>' +
      ['Jornadas', 'Entrada real (mediana)', 'Traslado declarado', 'Salto medio', '% en la entrada']
        .map(function (t) { return '<th ' + th + '>' + t + '</th>'; }).join('') + '</tr>';
    html += '<tr>' +
      '<td ' + td + '>' + j.n + '</td>' +
      '<td ' + td + ' style="padding:6px 10px;font-weight:600">' +
        (j.entradaMediana == null ? '—' : fHoras_(j.entradaMediana)) + '</td>' +
      '<td ' + td + '>' +
        (j.entradaDeclarada == null ? '—' : fHoras_(j.entradaDeclarada)) + '</td>' +
      '<td ' + td + '>' +
        (j.nSaltos ? fHoras_(j.saltoMedio) : '—') + '</td>' +
      '<td ' + td + '>' +
        (j.pctEntrada != null ? Math.round(j.pctEntrada * 100) + '%' : '—') +
      '</td></tr></table>';
    if (j.contaminadas > 0) {
      const pctCont = j.n ? Math.round(j.contaminadas / j.n * 100) : 0;
      // Contaminadas del mes calendario en curso (KPI de calidad de dato).
      const ahora = hoy_();
      const mesIni = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
      let contMes = 0, nMes = 0;
      (m.jornadas || []).forEach(function (x) {
        if (!x.fecha || x.fecha < mesIni) return;
        nMes++;
        if (x.contaminada) contMes++;
      });
      const pctMes = nMes ? Math.round(contMes / nMes * 100) : null;
      const umbral = CFG.umbralContamMes != null ? CFG.umbralContamMes : 25;
      const alertaMes = pctMes != null && pctMes >= umbral;
      // Lista corta de fechas contaminadas (máx 8) para que el correo sea accionable.
      const fechasCont = (m.jornadas || [])
        .filter(function (x) { return x.contaminada; })
        .sort(function (a, b) { return b.fecha - a.fecha; })
        .slice(0, 8)
        .map(function (x) {
          return fFecha_(x.fecha) + (x.parque ? ' · ' + x.parque : '') +
            (x.trasPrim != null ? ' (' + fHoras_(x.trasPrim) + ')' : '');
        });
      if (alertaMes) {
        html += '<p style="margin:0 0 8px;padding:12px 14px;background:#fdecea;' +
                'border-left:4px solid #c0392b;font-size:13px;color:#6b1c14">' +
                '<b>Alerta de calidad de dato:</b> este mes el ' + pctMes + '% de las jornadas ' +
                '(' + contMes + '/' + nMes + ') tienen el standby metido en el traslado ' +
                '(umbral ' + umbral + '%). Conviene revisar el registro de horas de inicio/STOP.</p>';
      }
      html += '<p style="margin:0 0 8px;padding:10px 14px;background:#f5f7fa;' +
              'border-left:3px solid ' + (alertaMes ? '#c0392b' : '#946200') + ';font-size:13px">' +
              '<b>' + j.contaminadas + ' de ' + j.n + ' jornada(s) contaminadas</b> (' + pctCont + '% del total). ' +
              (pctMes != null
                ? 'Este mes: <b>' + contMes + '/' + nMes + ' (' + pctMes + '%)</b>. '
                : '') +
              'El primer traslado del día casi coincide con el standby (±30 min): ' +
              'esas horas no son desplazamiento, son espera.</p>';
      if (fechasCont.length) {
        html += '<p style="margin:0 0 18px;color:#616e7c;font-size:12px">' +
                'Días: ' + fechasCont.join('; ') +
                (j.contaminadas > fechasCont.length ? '…' : '') + '.</p>';
      }
    } else {
      html += '<p style="margin:0 0 18px;color:#9aa5b1;font-size:12px">' +
              'Ninguna jornada muestra el patrón traslado ≈ standby. ' +
              'La mediana de entrada ya descuenta el standby del día.</p>';
    }
  }

  if (nErr) {
    html += '<h3 style="font-size:14px;margin:0 0 8px">Errores de datos</h3><ul style="margin:0 0 18px;padding-left:20px">';
    errs.filter(function (e) { return e[1] === 'error'; }).slice(0, 10).forEach(function (e) {
      html += '<li style="margin-bottom:4px">Fila ' + (e[0] || '?') + ': ' + e[3] + '</li>';
    });
    html += '</ul>';
  }

  if (CFG.urlTablero) {
    const base = String(CFG.urlTablero).replace(/\/$/, '');
    html += '<p style="margin:18px 0 0;padding:12px 14px;background:#f0f4f8;border-radius:3px;font-size:13px">' +
            '<b>Abrir en el tablero</b> (sin subir datos: cargá la planilla allí o usá la demo):<br>' +
            '<a href="' + base + '/?tab=jornada" style="color:#0b5fcc">Jornada y traslados</a> · ' +
            '<a href="' + base + '/?tab=avance" style="color:#0b5fcc">Avance</a> · ' +
            '<a href="' + base + '/?tab=subidas" style="color:#0b5fcc">Subidas y hueco t2</a> · ' +
            '<a href="' + base + '/?demo&tab=subidas" style="color:#0b5fcc">Demo con PE Echo (t2)</a> · ' +
            '<a href="' + base + '/?demo&tab=jornada" style="color:#0b5fcc">Demo con jornada</a>' +
            '</p>';
  }

  html += '<p style="color:#9aa5b1;font-size:12px;margin-top:24px;border-top:1px solid #e4e7eb;padding-top:12px">' +
          'Generado desde la planilla. El detalle completo está en las hojas ' +
          CFG.hojaErrores + ' y ' + CFG.hojaResumen + '.</p></div>';

  // Prefijo en asunto si el mes supera el umbral de jornadas contaminadas.
  let prefijoAsunto = '';
  if (m.jorn && m.jorn.contaminadas > 0 && m.jornadas && m.jornadas.length) {
    const ahora = hoy_();
    const mesIni = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    let contMes = 0, nMes = 0;
    m.jornadas.forEach(function (x) {
      if (!x.fecha || x.fecha < mesIni) return;
      nMes++;
      if (x.contaminada) contMes++;
    });
    const pctMes = nMes ? Math.round(contMes / nMes * 100) : 0;
    const umbral = CFG.umbralContamMes != null ? CFG.umbralContamMes : 25;
    if (nMes && pctMes >= umbral) prefijoAsunto = '[Calidad dato] ';
  }
  // Prefijo [Subida] si el hueco t2 supera el umbral. Si ya hay [Calidad dato],
  // se concatena después (la calidad de registro manda en el triage del correo).
  if (m.totAtrapadaT2 > 0 && m.totWtg > 0) {
    const pctT2 = Math.round(m.totAtrapadaT2 / m.totWtg * 100);
    const uT2 = CFG.umbralAtrapadaT2 != null ? CFG.umbralAtrapadaT2 : 15;
    if (pctT2 >= uT2 && prefijoAsunto.indexOf('[Subida]') < 0) {
      prefijoAsunto = prefijoAsunto
        ? prefijoAsunto.replace(/\s+$/, '') + ' [Subida] '
        : '[Subida] ';
    }
  }
  // Prefijo [Doble↑] si nDoble subió ≥ umbral vs correo anterior (manda sobre [Doble]).
  if (m._difNDoble && m._difNDoble.alertaSubida && prefijoAsunto.indexOf('[Doble↑]') < 0) {
    prefijoAsunto = prefijoAsunto
      ? prefijoAsunto.replace(/\s+$/, '') + ' [Doble↑] '
      : '[Doble↑] ';
  }
  // Prefijo [Doble] si hay parques con t2 + standby por viento (umbral CFG).
  const uDob = CFG.umbralDoblePresion != null ? CFG.umbralDoblePresion : 1;
  if ((m.nDoblePresion || 0) >= uDob &&
      prefijoAsunto.indexOf('[Doble]') < 0 &&
      prefijoAsunto.indexOf('[Doble↑]') < 0) {
    prefijoAsunto = prefijoAsunto
      ? prefijoAsunto.replace(/\s+$/, '') + ' [Doble] '
      : '[Doble] ';
  }
  // Prefijo [Acceso] si la mediana de entrada real supera el umbral (logística).
  const uEnt = CFG.umbralEntradaMin != null ? CFG.umbralEntradaMin : 90;
  if (m.jorn && m.jorn.entradaMediana != null && m.jorn.entradaMediana >= uEnt &&
      prefijoAsunto.indexOf('[Acceso]') < 0) {
    prefijoAsunto = prefijoAsunto
      ? prefijoAsunto.replace(/\s+$/, '') + ' [Acceso] '
      : '[Acceso] ';
  }
  // Prefijo [Cobertura]: % en Zoomable bajo (plataforma no refleja la captura).
  const minW = CFG.minWtgCobertura != null ? CFG.minWtgCobertura : 10;
  const uCob = CFG.umbralCoberturaZoom != null ? CFG.umbralCoberturaZoom : 50;
  if ((m.totWtg || 0) >= minW && m.totZoom != null &&
      prefijoAsunto.indexOf('[Cobertura]') < 0) {
    const pctZ = Math.round((m.totZoom / m.totWtg) * 100);
    if (pctZ < uCob) {
      prefijoAsunto = prefijoAsunto
        ? prefijoAsunto.replace(/\s+$/, '') + ' [Cobertura] '
        : '[Cobertura] ';
    }
  }

  const asunto = construirAsuntoResumen_(m, venc, prefijoAsunto);
  MailApp.sendEmail({
    to: destinos.join(','),
    subject: asunto,
    htmlBody: html
  });

  // Persistir ranking de este correo para el diff del próximo (solo conteos).
  if (m._snapRankT2) {
    guardarSnapshotRankingT2_(m._snapRankT2);
  } else if ((m.totAtrapadaT2 || 0) > 0) {
    const fechaSnap = Utilities.formatDate(hoy_(), CFG.zona, 'yyyy-MM-dd');
    guardarSnapshotRankingT2_(packSnapshotRankingT2_(m.resumen, CFG.slaDias, fechaSnap));
  }
  // Persist nDoble para el próximo correo.
  {
    const fechaN = Utilities.formatDate(hoy_(), CFG.zona, 'yyyy-MM-dd');
    guardarSnapshotNDoble_(packSnapshotNDoble_(m.nDoblePresion || 0, fechaN));
  }
  // Persist ranking doble por parque.
  if (m._snapRankDoble) {
    guardarSnapshotRankingDoble_(m._snapRankDoble);
  } else if ((m.doblesPresion || []).length) {
    const fechaD = Utilities.formatDate(hoy_(), CFG.zona, 'yyyy-MM-dd');
    guardarSnapshotRankingDoble_(packSnapshotRankingDoble_(m.doblesPresion, fechaD));
  }

  SpreadsheetApp.getActiveSpreadsheet().toast('Enviado a ' + destinos.join(', '), 'Correo', 6);
}

/* ═══════════════════════════════════════════════════════════════════
   DISPARADORES
   ═══════════════════════════════════════════════════════════════════ */

function instalarDisparador() {
  quitarDisparador();
  ScriptApp.newTrigger('revisionDiaria').timeBased().atHour(7).everyDays(1).create();
  SpreadsheetApp.getActiveSpreadsheet().toast(
    'Se revisará todos los días a las 07:00 y te llegará el resumen.', 'Activado', 8);
}

function quitarDisparador() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'revisionDiaria') ScriptApp.deleteTrigger(t);
  });
}

function revisionDiaria() {
  validarAhora();
  construirResumen();
  enviarResumen();
}

/* ═══════════════════════════════════════════════════════════════════
   ÚNICA FUNCIÓN QUE MODIFICA UNA HOJA DE DATOS
   Agrega una columna nueva al final con lista desplegable de causas.
   Pide confirmación y no toca ninguna columna existente.
   ═══════════════════════════════════════════════════════════════════ */

function agregarListaDeCausas() {
  const ui = SpreadsheetApp.getUi();
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG.hojaDetalle);
  if (!hoja) { ui.alert('No existe la hoja "' + CFG.hojaDetalle + '".'); return; }

  const col = hoja.getLastColumn() + 1;
  const filas = Math.max(hoja.getLastRow(), 2);

  const r = ui.alert('Agregar lista de causas',
    'Se va a crear una columna nueva llamada "Causa standby" en la posición ' + col +
    ' de la hoja "' + CFG.hojaDetalle + '", con una lista desplegable de ' + CAUSAS.length +
    ' opciones.\n\nNo se modifica ninguna columna existente.\n\n¿Continuar?',
    ui.ButtonSet.YES_NO);
  if (r !== ui.Button.YES) return;

  hoja.getRange(1, col).setValue('Causa standby').setFontWeight('bold');

  const opciones = CAUSAS.map(function (c) { return c[0]; }).concat(['OTRO']);
  const regla = SpreadsheetApp.newDataValidation()
    .requireValueInList(opciones, true)
    .setAllowInvalid(false)
    .setHelpText('Elige la causa. Si no está en la lista, usa OTRO y explica en Observaciones.')
    .build();
  hoja.getRange(2, col, filas - 1, 1).setDataValidation(regla);

  hoja.autoResizeColumn(col);
  ui.alert('Listo',
    'La columna "Causa standby" quedó en la posición ' + col + '.\n\n' +
    'A partir de ahora el script prefiere esa columna sobre el texto libre de Observaciones.',
    ui.ButtonSet.OK);
}
