// Panel de mini apps de Nayes.
// Lee las estadísticas de cada app directo desde el navegador, con el usuario de cada una.
// Las claves de Firebase de abajo son públicas por diseño: la seguridad la dan el login
// y las reglas de Firestore. Acá no hay claves secretas.

const FUENTES = {
  nj: {
    nombre: 'Stock y ventas',
    ayuda: 'El mismo usuario y contraseña de la app de Stock y ventas.',
    firebase: { apiKey: 'AIzaSyBivERy0Jcng2pFMuzBznS_9yRmh7XKZMo', authDomain: 'nayes-jeans.firebaseapp.com', projectId: 'nayes-jeans', appId: '1:719262175009:web:1acddec2905094df82b860' },
  },
  cp: {
    nombre: 'Comprobantes',
    ayuda: 'El mismo usuario y contraseña de la app de Comprobantes.',
    firebase: { apiKey: 'AIzaSyBEGW7kHyvEJIXu3csVYfibX3iDy55rZR8', authDomain: 'nayes-comprobantes.firebaseapp.com', projectId: 'nayes-comprobantes', appId: '1:1077253473925:web:760f2e8157013e83934bec' },
  },
};

const LINKS = {
  stock: 'https://naye143.github.io/nayes-jeans/',
  comprobantes: 'https://naye143.github.io/comprobantes/',
  catalogo: 'https://nayesjeans.github.io/',
  asesor: '', // falta el link de Vercel
};

const PAGINAS = [
  { grupo: 'Principal' },
  { id: 'inicio', nombre: 'Dashboard', icono: 'grid' },
  { id: 'ia', nombre: 'Gasto en IA', icono: 'spark', fuente: 'cp' },
  { id: 'gastos', nombre: 'Gastos', icono: 'money' },
  { grupo: 'Mis apps' },
  { id: 'stock', nombre: 'Stock y ventas', icono: 'box', fuente: 'nj' },
  { id: 'comprobantes', nombre: 'Comprobantes', icono: 'receipt', fuente: 'cp' },
  { id: 'catalogo', nombre: 'Catálogo por mayor', icono: 'bag', fuente: 'nj' },
  { id: 'asesor', nombre: 'Asesor financiero', icono: 'wallet' },
  { grupo: 'Ajustes' },
  { id: 'conexiones', nombre: 'Conexiones', icono: 'plug' },
];

const ICONOS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  bag: '<path d="M6 7h12l-1 14H7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M6 6l9-3 1 3"/>',
  plug: '<path d="M9 2v6M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
  money: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.5-.6-3-1.5M12 6v2M12 16v2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
};
const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n] || ''}</svg>`;

// ---------- utilidades ----------
const DEMO = new URLSearchParams(location.search).has('demo');
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = (x) => Number(x) || 0;
const plata = (n) => {
  n = N(n);
  if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' M';
  return '$' + Math.round(n).toLocaleString('es-AR');
};
const usd = (n, dec = 2) => 'US$ ' + N(n).toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const usdCorto = (n) => usd(n, N(n) < 1 ? 3 : 2);
const diaKey = (d) => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const haceDias = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const etiquetaDia = (k) => { const [, m, d] = k.split('-'); return `${+d} ${MESES[+m - 1]}`; };
const hace = (ms) => {
  const s = (Date.now() - ms) / 1000;
  if (s < 90) return 'recién';
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400);
  return d === 1 ? 'ayer' : `hace ${d} días`;
};
const toMail = (u) => { u = String(u || '').trim().toLowerCase().replace(/\s+/g, ''); return u.includes('@') ? u : u + '@nayes.local'; };
const leer = (k, def) => { try { return localStorage.getItem(k) ?? def; } catch { return def; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

// ---------- estado ----------
const S = {
  pagina: PAGINAS.some((p) => p.id && p.id === location.hash.slice(1)) ? location.hash.slice(1) : 'inicio',
  periodo: [1, 7, 30].includes(+leer('periodo', 7)) ? +leer('periodo', 7) : 7,
  fb: {},     // fuente -> { auth, db, user }
  datos: {},  // fuente -> Promise de datos crudos
  error: {},
};

function fb(f) {
  if (!S.fb[f]) {
    const app = firebase.initializeApp(FUENTES[f].firebase, f);
    S.fb[f] = { auth: app.auth(), db: app.firestore(), user: undefined };
  }
  return S.fb[f];
}
const conectada = (f) => DEMO || Boolean(S.fb[f]?.user);

// ---------- lectura de datos ----------
async function cargarNJ() {
  const { db } = fb('nj');
  const desde = haceDias(59).toISOString();
  const [ventas, articulos, pedidos, cfg] = await Promise.all([
    db.collection('ventas').where('fecha', '>=', desde).get(),
    db.collection('articulos').get(),
    db.collection('pedidos').get(),
    db.doc('config/general').get(),
  ]);
  return {
    ventas: ventas.docs.map((d) => d.data()).filter((v) => !v.anulada),
    articulos: articulos.docs.map((d) => d.data()),
    pedidos: pedidos.docs.map((d) => d.data()),
    minimo: Number.isFinite(cfg.data()?.minimo) ? cfg.data().minimo : 5,
  };
}

async function cargarCP() {
  const { db, user } = fb('cp');
  const base = `espacios/${user.uid}`;
  const [lista, estado, cuentas] = await Promise.all([
    db.collection(`${base}/comprobantes`).where('ms', '>=', haceDias(59).getTime()).orderBy('ms', 'desc').get(),
    db.doc(`${base}/datos/estado`).get(),
    db.doc(`${base}/datos/cuentas`).get(),
  ]);
  return {
    comprobantes: lista.docs.map((x) => x.data()),
    estado: estado.data() || null,
    cuentas: cuentas.data()?.cuentas || [],
  };
}

function datos(f) {
  if (DEMO) return Promise.resolve((S.datos[f] ||= EJEMPLO[f]()));
  if (!conectada(f)) return Promise.resolve(null);
  if (!S.datos[f]) {
    S.datos[f] = (f === 'nj' ? cargarNJ() : cargarCP())
      .then((d) => { delete S.error[f]; return d; })
      .catch((e) => { console.error(e); S.error[f] = e.code || e.message; return null; });
  }
  return S.datos[f];
}

// ---------- cálculos ----------
const stockTot = (a) => {
  let t = 0;
  for (const v of Object.values(a.stock || {})) t += N(v);
  for (const dep of Object.values(a.sd || {})) for (const v of Object.values(dep || {})) t += N(v);
  return t;
};
const totVenta = (v) => N(v.total) + N(v.sena);
const diasPeriodo = (n) => [...Array(n)].map((_, i) => diaKey(haceDias(n - 1 - i)));
const enDias = (keys) => { const set = new Set(keys); return (k) => set.has(k); };
const cambio = (ahora, antes) => (antes > 0 ? Math.round(((ahora - antes) / antes) * 100) : null);

function calcVentas(d, p) {
  const actual = enDias(diasPeriodo(p));
  const previo = enDias(diasPeriodo(2 * p).slice(0, p));
  const va = d.ventas.filter((v) => actual(diaKey(v.fecha)));
  const vp = d.ventas.filter((v) => previo(diaKey(v.fecha)));
  const total = va.reduce((s, v) => s + totVenta(v), 0);
  const graf = diasPeriodo(Math.max(7, p)).map((k) => ({ k, a: d.ventas.filter((v) => diaKey(v.fecha) === k).reduce((s, v) => s + totVenta(v), 0) }));
  const porPago = {};
  for (const v of va) {
    const pagos = Array.isArray(v.pagos) && v.pagos.length ? v.pagos : [{ m: v.pago || 'Otro', monto: totVenta(v) }];
    for (const x of pagos) porPago[x.m || 'Otro'] = (porPago[x.m || 'Otro'] || 0) + N(x.monto);
  }
  const activos = d.articulos.filter((a) => a.activo !== false);
  const bajo = activos.filter((a) => { const t = stockTot(a); return t > 0 && t <= d.minimo; });
  const sin = activos.filter((a) => stockTot(a) <= 0);
  const pend = d.pedidos.filter((x) => !['Entregado', 'Cancelado'].includes(x.estado));
  const porEstado = {};
  for (const x of pend) porEstado[x.estado || 'Sin estado'] = (porEstado[x.estado || 'Sin estado'] || 0) + 1;
  return {
    total, cambio: cambio(total, vp.reduce((s, v) => s + totVenta(v), 0)),
    cantidad: va.length, prendas: va.reduce((s, v) => s + N(v.unidades), 0),
    ticket: va.length ? total / va.length : 0,
    graf, porPago, porEstado,
    stock: { ok: activos.length - bajo.length - sin.length, bajo: bajo.length, sin: sin.length, listaBajo: bajo.slice(0, 8) },
    pendientes: pend.length,
  };
}

function calcCatalogo(d) {
  const pub = d.articulos.filter((a) => a.activo !== false && a.catalogo !== false && a.nombre);
  const sin = pub.filter((a) => stockTot(a) <= 0).length;
  const ocultos = d.articulos.filter((a) => a.activo !== false && a.catalogo === false).length;
  return { publicados: pub.length, sin, con: pub.length - sin, ocultos };
}

function calcComprobantes(d, p) {
  const actual = enDias(diasPeriodo(p));
  const previo = enDias(diasPeriodo(2 * p).slice(0, p));
  const valido = (c) => !['desconocidos', 'descartados'].includes(c.destino);
  // "Hoy" se compara con ayer hasta la misma hora, para que no parezca que bajó.
  const corte = p === 1 ? (c) => c.ms <= Date.now() - 864e5 : () => true;
  const ca = d.comprobantes.filter((c) => actual(diaKey(c.ms)));
  const cp = d.comprobantes.filter((c) => previo(diaKey(c.ms)) && corte(c));
  // Cobrado: solo pesos, sin repetidos y sin los que están para revisar.
  const cuentaPlata = (c) => valido(c) && !c.duplicado && (!c.moneda || c.moneda === 'ARS');
  const cobrado = ca.filter(cuentaPlata).reduce((s, c) => s + N(c.monto), 0);
  const cobradoUSD = ca.filter((c) => valido(c) && !c.duplicado && c.moneda === 'USD').reduce((s, c) => s + N(c.monto), 0);
  const repetidos = ca.filter((c) => c.duplicado).length;
  const nombres = Object.fromEntries(d.cuentas.map((c) => [c.id, c.nombre]));
  nombres.desconocidos = 'Para revisar';
  nombres.descartados = 'Descartados';
  const porCuenta = {};
  for (const c of ca) { const n = nombres[c.destino] || c.destino; porCuenta[n] = (porCuenta[n] || 0) + 1; }
  const graf = diasPeriodo(Math.max(7, p)).map((k) => ({ k, a: d.comprobantes.filter((c) => diaKey(c.ms) === k && valido(c)).length, b: d.comprobantes.filter((c) => diaKey(c.ms) === k && c.destino === 'desconocidos').length }));
  const e = d.estado;
  const prendida = e && Date.now() - N(e.visto) < 3 * 60 * 1000;
  return {
    cantidad: ca.length, cambio: cambio(ca.length, cp.length), cobrado, cobradoUSD, repetidos,
    asignados: ca.filter(valido).length,
    revisar: d.comprobantes.filter((c) => c.destino === 'desconocidos').length,
    porCuenta, graf,
    compu: !e ? 'sin' : !prendida ? 'apagada' : e.estado === 'conectado' ? 'ok' : 'desconectada',
    ultimos: d.comprobantes.slice(0, 6).map((c) => ({ ...c, cuenta: nombres[c.destino] || c.destino })),
  };
}

// El resumen de gasto en IA lo sube la compu de Comprobantes a datos/estado.ia
// (fechas en hora UTC, como las guarda la compu).
// Crédito cargado en la consola de Claude (se guarda en este navegador).
function leerCredito() { try { const c = JSON.parse(leer('credito', 'null')); return c && N(c.monto) > 0 && c.desde ? c : null; } catch { return null; } }
function calcCredito(d) {
  const c = leerCredito();
  const dias = d?.estado?.ia?.dias;
  if (!c || !dias) return c ? { ...c, sinDatos: true } : null;
  // Con la clave de admin en la compu llega el gasto real de Anthropic (ia.real). Tiene horas de demora,
  // así que desde el día en que se cortó se usa el mayor entre el real y el cálculo de la app.
  const real = d.estado.ia.real;
  const corte = real?.refrescado ? String(real.refrescado).slice(0, 10) : null;
  const todos = new Set([...Object.keys(dias), ...Object.keys(real?.dias || {})]);
  let gastado = 0;
  for (const k of todos) {
    if (k < c.desde) continue;
    const est = N(dias[k]?.total), r = N(real?.dias?.[k]);
    gastado += !real ? est : corte && k >= corte ? Math.max(r, est) : r;
  }
  const queda = Math.max(0, N(c.monto) - gastado);
  const ult = Object.entries(dias).filter(([k]) => k >= new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10));
  const porDia = ult.reduce((s, [, f]) => s + N(f.total), 0) / 7;
  return { ...c, real: Boolean(real), refrescado: real?.refrescado || null, gastado, queda, pct: Math.min(100, (gastado / N(c.monto)) * 100), alcanza: porDia > 0 ? Math.floor(queda / porDia) : null, viejo: c.desde < new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10) };
}
// ---------- gastos de servicios (Railway, plan de Claude, dominio, etc.) ----------
// Se guardan en Firebase de Comprobantes (espacios/{uid}/datos/panelGastos) para verlos en la compu y en el celu.
// Sin sesión de Comprobantes, quedan en este navegador.
async function leerGastos() {
  if (!DEMO && conectada('cp')) {
    try {
      const { db, user } = fb('cp');
      const d = await db.doc(`espacios/${user.uid}/datos/panelGastos`).get();
      if (d.exists) return { items: d.data().items || [], donde: 'nube' };
      const local = JSON.parse(leer('gastos', '[]'));
      return { items: local, donde: 'nube' };
    } catch (x) { console.warn('gastos', x); }
  }
  if (DEMO) return { items: S.gastosDemo ||= [{ id: 'r', nombre: 'Railway', monto: 5, moneda: 'USD', cada: 'mes' }, { id: 'c', nombre: 'Plan de Claude', monto: 20, moneda: 'USD', cada: 'mes' }, { id: 'd', nombre: 'Dominio', monto: 18000, moneda: 'ARS', cada: 'año' }], donde: 'demo' };
  try { return { items: JSON.parse(leer('gastos', '[]')), donde: 'local' }; } catch { return { items: [], donde: 'local' }; }
}
async function guardarGastos(items) {
  if (DEMO) { S.gastosDemo = items; return 'demo'; }
  guardar('gastos', JSON.stringify(items));
  if (!conectada('cp')) return 'local';
  const { db, user } = fb('cp');
  await db.doc(`espacios/${user.uid}/datos/panelGastos`).set({ items, actualizado: Date.now() });
  return 'nube';
}
// Lo gastado en la API de Claude en el mes calendario (real de Anthropic si está, si no el cálculo de la app)
function claudeMes(cp) {
  const ia = cp?.estado?.ia;
  if (!ia?.dias) return null;
  const mes = new Date().toISOString().slice(0, 7);
  const real = ia.real;
  const corte = real?.refrescado ? String(real.refrescado).slice(0, 10) : null;
  let total = 0;
  for (const k of new Set([...Object.keys(ia.dias), ...Object.keys(real?.dias || {})])) {
    if (!k.startsWith(mes)) continue;
    const est = N(ia.dias[k]?.total), r = N(real?.dias?.[k]);
    total += !real ? est : corte && k >= corte ? Math.max(r, est) : r;
  }
  const ult30 = [...Array(30)].map((_, i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
  const porMes = ult30.reduce((s, k) => s + Math.max(N(ia.dias[k]?.total), N(real?.dias?.[k])), 0);
  return { total, porMes, real: Boolean(real) };
}
const alMes = (g) => (g.cada === 'año' ? N(g.monto) / 12 : N(g.monto));
const montoMoneda = (n, moneda) => (moneda === 'ARS' ? plata(n) : usd(n));

function cajaCredito(cp) {
  const c = calcCredito(cp);
  const hoy = new Date().toISOString().slice(0, 10);
  const form = `<form class="credito" id="form-credito"><input name="monto" type="number" step="0.01" min="0" placeholder="Cargué US$ (ej: 5)" value="${c ? esc(c.monto) : ''}" required><input name="desde" type="date" max="${hoy}" value="${c ? esc(c.desde) : hoy}" required><button class="btn">${c ? 'Actualizar' : 'Guardar'}</button></form>`;
  if (!c) return caja('Crédito de Claude', 'Poné cuánto cargaste en la consola de Claude y qué día, y el panel te va restando lo que gasta la app', form);
  if (c.sinDatos) return caja('Crédito de Claude', `Cargaste ${usd(c.monto)}. Falta que la compu suba el gasto para poder restarlo.`, form);
  const color = c.queda <= N(c.monto) * 0.2 ? 'var(--red)' : c.queda <= N(c.monto) * 0.5 ? 'var(--amber)' : 'var(--green)';
  const cuerpo = `<div class="credito-top"><div><span class="muted small">Te queda${c.real ? '' : ' (aprox.)'}</span><div class="kpi-val" style="color:${color};margin:6px 0">${usd(c.queda)}</div><span class="muted small">de ${usd(c.monto)} cargados el ${esc(etiquetaDia(c.desde))}</span></div>
    <div class="credito-num"><span class="muted small">Gastado</span><b>${usdCorto(c.gastado)}</b><span class="muted small">${c.alcanza !== null ? `Al ritmo de esta semana alcanza para ~${c.alcanza} días` : 'Sin gasto esta semana'}</span></div></div>
    <div class="track big"><div class="fill" style="width:${c.pct}%;--c:${color}"></div></div>
    ${c.viejo ? '<p class="desc amber" style="margin:10px 0 0">La carga tiene más de 30 días: el gasto anterior a eso no está en el panel, así que puede quedarte menos.</p>' : ''}
    <p class="desc" style="margin:12px 0 14px">${c.real ? `<span class="up">● Gasto real de Anthropic</span>${c.refrescado ? `, al día hasta ${esc(new Date(c.refrescado).toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}` : ''}; lo más nuevo lo completa el cálculo de la app. Incluye todo lo que gasta esa cuenta de la API.` : 'Es un cálculo con los tokens de cada lectura. Para el número real, poné la clave de administrador en la compu.'} El saldo exacto siempre está en la consola de Claude (Billing).</p>${form}`;
  return caja('Crédito de Claude', c.real ? 'Lo que cargaste menos lo que gastó tu cuenta de Claude desde ese día' : 'Lo que cargaste menos lo que gastó la app desde ese día', cuerpo);
}

function calcIA(d, p) {
  const ia = d.estado?.ia;
  if (!ia || !ia.dias) return null;
  const fila = (k) => ia.dias[k] || { total: 0, comprobantes: 0, facturas: 0 };
  const keysUTC = (n) => [...Array(n)].map((_, i) => new Date(Date.now() - (n - 1 - i) * 864e5).toISOString().slice(0, 10));
  const keys = keysUTC(p);
  const prev = keysUTC(2 * p).slice(0, p);
  const sum = (ks, campo) => ks.reduce((s, k) => s + N(fila(k)[campo]), 0);
  const total = sum(keys, 'total');
  const comp = sum(keys, 'comprobantes');
  const fact = sum(keys, 'facturas');
  const ult30 = keysUTC(30);
  const promedio = sum(ult30, 'total') / 30;
  return {
    total, comp, fact, sinSeparar: Math.max(0, total - comp - fact),
    cambio: cambio(total, sum(prev, 'total')),
    hoy: N(fila(keys[keys.length - 1]).total), limite: N(ia.limiteDiario),
    promedio, proyMes: promedio * 30,
    porUsuario: Array.isArray(ia.usuarios) ? Object.fromEntries(ia.usuarios.map((u) => [u.nombre || 'Sin nombre', keys.reduce((s, k) => s + N(u.dias?.[k]), 0)])) : null,
    graf: keysUTC(Math.max(7, p)).map((k) => { const f = fila(k); const c = N(f.comprobantes), fa = N(f.facturas); const resto = Math.max(0, N(f.total) - c - fa); return { k, a: c + resto, b: fa }; }),
  };
}

// ---------- datos de ejemplo (?demo) ----------
const EJEMPLO = {
  nj() {
    const ventas = [];
    for (let i = 0; i < 60; i++) {
      const n = 2 + ((i * 7) % 5);
      for (let j = 0; j < n; j++) ventas.push({ fecha: new Date(haceDias(i).getTime() + (10 + j) * 36e5).toISOString(), total: 18000 + ((i * 13 + j * 29) % 9) * 6500, unidades: 1 + ((i + j) % 4), pago: ['Efectivo', 'Transferencia', 'Mercado Pago', 'Débito'][(i + j) % 4] });
    }
    const articulos = [...Array(90)].map((_, i) => ({ nombre: `Jean modelo ${i + 1}`, activo: true, catalogo: i % 11 !== 0, stock: { [`${36 + (i % 6) * 2}|Azul`]: i % 13 === 0 ? 0 : i % 7 === 0 ? 3 : 12 + (i % 9) } }));
    const pedidos = [{ estado: 'Pendiente' }, { estado: 'Pendiente' }, { estado: 'Listo' }, { estado: 'Entregado' }, { estado: 'En camino' }];
    return { ventas, articulos, pedidos, minimo: 5 };
  },
  cp() {
    const cuentas = [{ id: 'mp', nombre: 'Mercado Pago Nayes' }, { id: 'gal', nombre: 'Galicia' }, { id: 'bna', nombre: 'Banco Nación' }];
    const comprobantes = [];
    for (let i = 0; i < 60; i++) {
      const n = 4 + ((i * 5) % 7);
      for (let j = 0; j < n; j++) comprobantes.push({ ms: Math.min(Date.now() - 6e5 * (j + 1), haceDias(i).getTime() + (9 + j) * 36e5), destino: j % 9 === 4 ? 'desconocidos' : ['mp', 'gal', 'mp', 'bna'][(i + j) % 4], monto: 15000 + ((i * 17 + j * 31) % 12) * 4500, pagador: ['María G.', 'Local Once', 'Romina', 'Carla P.'][(i + j) % 4] });
    }
    comprobantes.sort((a, b) => b.ms - a.ms);
    const dias = {};
    for (let i = 0; i < 30; i++) { const c = 0.03 + ((i * 7) % 6) * 0.012, f = i % 3 ? 0.01 + ((i * 3) % 4) * 0.008 : 0; dias[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)] = { total: c + f, comprobantes: c, facturas: f }; }
    const realDias = Object.fromEntries(Object.entries(dias).map(([k, f]) => [k, +(f.total * 1.04).toFixed(4)]));
    return { comprobantes, cuentas, estado: { estado: 'conectado', visto: Date.now() - 30000, ia: { limiteDiario: 1, dias, usuarios: [['Naye', 0.6], ['Local Once', 0.3], ['Romina', 0.1]].map(([nombre, f]) => ({ nombre, dias: Object.fromEntries(Object.entries(dias).map(([k, v]) => [k, +(v.total * f).toFixed(4)])) })), real: { dias: realDias, refrescado: new Date(Date.now() - 5 * 36e5).toISOString() } } } };
  },
};

// ---------- piezas de interfaz ----------
const flecha = (c, invertir) => {
  if (c === null || c === undefined) return '';
  const bueno = invertir ? c <= 0 : c >= 0;
  return `<span class="${bueno ? 'up' : 'down'}">${c >= 0 ? '↑' : '↓'} ${Math.abs(c)}%</span> `;
};
const NOMBRES_PERIODO = { 1: 'Hoy', 7: 'Últimos 7 días', 30: 'Últimos 30 días' };
const nombrePeriodo = () => NOMBRES_PERIODO[S.periodo];

const kpi = (titulo, icono, valor, pie) => `<div class="kpi"><div class="kpi-head"><span>${esc(titulo)}</span>${ico(icono)}</div><div class="kpi-val" title="${esc(valor)}">${esc(valor)}</div><div class="kpi-foot">${pie}</div></div>`;

function barras(graf, fmt, { limite } = {}) {
  const max = Math.max(limite || 0, ...graf.map((x) => N(x.a) + N(x.b)), 0) || 1;
  const mucho = graf.length > 10;
  const cols = graf.map((x) => {
    const ha = (N(x.a) / max) * 100, hb = (N(x.b) / max) * 100;
    return `<div class="col" data-tip="${esc(etiquetaDia(x.k))}: ${esc(fmt(x))}">${hb ? `<i class="b" style="height:${hb}%"></i>` : ''}<i class="a" style="height:${ha}%${ha ? '' : ';border:0'}"></i></div>`;
  }).join('');
  const lim = limite ? `<div class="limite" style="bottom:${(limite / max) * 100}%" title="Límite diario"></div>` : '';
  const labels = graf.map((x, i) => `<span>${!mucho || i % 5 === 4 || i === graf.length - 1 ? esc(etiquetaDia(x.k)) : ''}</span>`).join('');
  return `<div class="chart-wrap"><div class="chart${mucho ? ' mucho' : ''}">${cols}</div>${lim}</div><div class="labels${mucho ? ' mucho' : ''}">${labels}</div>`;
}

function distribucion(obj, fmt = (n) => n, colores) {
  const filas = Object.entries(obj).sort((a, b) => b[1] - a[1]);
  if (!filas.length) return '<p class="empty">Sin datos en este período.</p>';
  const max = filas[0][1] || 1;
  return `<div class="dist">${filas.map(([n, v], i) => `<div class="dist-row"><span class="name" title="${esc(n)}">${esc(n)}</span><div class="track"><div class="fill" style="width:${(v / max) * 100}%;${colores ? `--c:${colores[i % colores.length]}` : ''}"></div></div><span class="num">${esc(fmt(v))}</span></div>`).join('')}</div>`;
}

function dona(partes, centro) {
  const total = partes.reduce((s, p) => s + p.v, 0);
  let acc = 0;
  const grad = total ? partes.map((p) => { const a = (acc / total) * 360; acc += p.v; return `${p.c} ${a}deg ${(acc / total) * 360}deg`; }).join(',') : 'var(--track) 0deg 360deg';
  return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${grad})"><b${String(centro).length > 6 ? ' class="largo"' : ''}>${esc(centro)}</b></div><div class="donut-legend">${partes.map((p) => `<span style="--c:${p.c}">${esc(p.n)}<strong>${esc(p.fmt ? p.fmt(p.v) : p.v)}</strong></span>`).join('')}</div></div>`;
}

const caja = (titulo, desc, cuerpo, extra = '') => `<section class="box"><h2>${esc(titulo)}${extra}</h2><p class="desc">${esc(desc)}</p>${cuerpo}</section>`;
const encabezado = (t, s) => `<h1>${esc(t)}</h1><p class="sub">${esc(s)}</p>`;
const donaStock = (v) => dona([{ n: 'Con stock', v: v.stock.ok, c: 'var(--green)' }, { n: 'Stock bajo', v: v.stock.bajo, c: 'var(--amber)' }, { n: 'Sin stock', v: v.stock.sin, c: 'var(--red)' }], v.stock.ok + v.stock.bajo + v.stock.sin);
const leyendaIA = (limite) => `<div class="legend"><span style="--c:var(--green)">Comprobantes</span><span style="--c:var(--violet)">Facturas</span>${limite ? '<span style="--c:var(--red)">Límite diario</span>' : ''}</div>`;
const iaPendiente = () => caja('Gasto en IA', 'Lo que se gasta en Claude en Comprobantes y Facturas', '<p class="empty">Todavía no llegan los datos de gasto. Aparecen cuando el programa de Comprobantes tenga la última versión.</p>');

function filtros(app) {
  const seg = [1, 7, 30].map((p) => `<button data-periodo="${p}" aria-pressed="${S.periodo === p}">${NOMBRES_PERIODO[p]}</button>`).join('');
  const abrir = app ? `<a class="btn" href="${esc(LINKS[app] || '#')}" target="_blank" rel="noopener" ${LINKS[app] ? '' : 'aria-disabled="true"'}>${ico('ext')} Abrir app</a>` : '';
  return `<div class="bar"><div class="seg" role="group" aria-label="Período">${seg}</div>${abrir}</div>`;
}

function pedirLogin(f) {
  return `<section class="box"><h2>Conectá ${esc(FUENTES[f].nombre)}</h2><p class="desc">${esc(FUENTES[f].ayuda)}</p>
    <form class="login" data-fuente="${f}"><input name="u" placeholder="Usuario" autocomplete="username" required><input name="p" type="password" placeholder="Contraseña" autocomplete="current-password" required><button class="btn">Entrar</button></form>
    <p class="err" data-err></p></section>`;
}
const errorDatos = (f) => `<section class="box"><h2>No pude leer ${esc(FUENTES[f].nombre)}</h2><p class="desc">Error: ${esc(S.error[f])}. Probá con el botón de actualizar arriba a la derecha.</p></section>`;
const sinDatos = (f) => (conectada(f) && S.error[f] ? errorDatos(f) : pedirLogin(f));

// ---------- páginas ----------
const VISTAS = {
  async inicio() {
    const [nj, cp] = await Promise.all([datos('nj'), datos('cp')]);
    const p = S.periodo;
    const v = nj && calcVentas(nj, p);
    const c = cp && calcComprobantes(cp, p);
    const ia = cp && calcIA(cp, p);
    const k = [
      kpi('Ventas', 'money', v ? plata(v.total) : '—', v ? `${flecha(v.cambio)}${esc(nombrePeriodo())}` : 'Conectá Stock y ventas'),
      kpi('Comprobantes', 'receipt', c ? String(c.cantidad) : '—', c ? `${flecha(c.cambio)}${plata(c.cobrado)} cobrado${S.periodo === 1 ? ' · vs. ayer a esta hora' : ''}` : 'Conectá Comprobantes'),
      kpi('Para revisar', 'clock', c ? String(c.revisar) : '—', c ? (c.revisar ? '<span class="down">↓ Necesita atención</span>' : '<span class="up">✓ Todo en orden</span>') : '—'),
      kpi('Gasto en IA', 'spark', ia ? usdCorto(ia.total) : '—', ia ? (calcCredito(cp)?.queda !== undefined ? `Te quedan <b>${usd(calcCredito(cp).queda)}</b> de crédito` : `${flecha(ia.cambio, true)}${esc(nombrePeriodo())}`) : cp ? 'Falta actualizar la compu' : 'Conectá Comprobantes'),
    ].join('');
    const tag = v && v.cambio !== null ? ` <span class="tag${v.cambio < 0 ? ' down' : ''}">${v.cambio >= 0 ? '↗' : '↘'} ${Math.abs(v.cambio)}%</span>` : '';
    const ventasBox = v ? caja('Ventas', `${nombrePeriodo()}: ${plata(v.total)} en ${v.cantidad} ventas`, barras(v.graf, (x) => plata(x.a)), tag) : sinDatos('nj');
    const iaBox = cp ? (ia ? caja('Gasto en IA', 'Lo que se gasta en Claude por día en Comprobantes y Facturas', barras(ia.graf, (x) => usdCorto(N(x.a) + N(x.b))) + leyendaIA()) : iaPendiente()) : sinDatos('cp');
    const fila = [c ? caja('Comprobantes por cuenta', nombrePeriodo(), distribucion(c.porCuenta)) : '', v ? caja('Estado del stock', 'Artículos activos', donaStock(v)) : ''].filter(Boolean);
    return `<h1>Hola, Naye</h1><p class="sub">Así vienen tus mini apps</p>${filtros()}<div class="kpis">${k}</div>${ventasBox}${fila.length ? `<div class="row2">${fila.join('')}</div><div class="gap"></div>` : ''}${iaBox}`;
  },

  async ia() {
    const head = encabezado('Gasto en IA', 'Lo que se gasta en Claude en Comprobantes y Facturas');
    const cp = await datos('cp');
    if (!cp) return head + sinDatos('cp');
    const ia = calcIA(cp, S.periodo);
    if (!ia) return head + iaPendiente() + cajaCredito(cp);
    const usoHoy = ia.limite ? Math.round((ia.hoy / ia.limite) * 100) : null;
    const k = [
      kpi('Gasto total', 'spark', usdCorto(ia.total), `${flecha(ia.cambio, true)}${esc(nombrePeriodo())}`),
      kpi('Comprobantes', 'receipt', usdCorto(ia.comp + ia.sinSeparar), 'Leer comprobantes de pago'),
      kpi('Facturas', 'box', usdCorto(ia.fact), 'Pedidos de factura'),
      kpi('Hoy', 'clock', usdCorto(ia.hoy), ia.limite ? `<span class="${usoHoy >= 80 ? 'down' : 'up'}">${usoHoy}% del freno de ${usd(ia.limite)}</span>` : 'Sin freno diario'),
    ].join('');
    const maxDia = Math.max(...ia.graf.map((x) => N(x.a) + N(x.b)));
    const mostrarLimite = ia.limite && ia.limite <= maxDia * 3 ? ia.limite : 0;
    const graf = caja('Gasto por día', mostrarLimite ? 'La línea roja es el freno diario: si se pasa, lo que llega ese día va a Revisar sin usar IA' : `Lejos del freno diario de ${usd(ia.limite)}`, barras(ia.graf, (x) => `${usdCorto(N(x.a) + N(x.b))} (comp. ${usdCorto(x.a)} · fact. ${usdCorto(x.b)})`, { limite: mostrarLimite }) + leyendaIA(mostrarLimite));
    const reparto = caja('En qué se va', nombrePeriodo(), dona([{ n: 'Comprobantes', v: ia.comp + ia.sinSeparar, c: 'var(--green)', fmt: usdCorto }, { n: 'Facturas', v: ia.fact, c: 'var(--violet)', fmt: usdCorto }], usdCorto(ia.total)));
    const proy = caja('Proyección', 'Según el promedio de los últimos 30 días', `<div class="list"><div class="li"><span>Promedio por día</span><b>${usdCorto(ia.promedio)}</b></div><div class="li"><span>Si sigue así, en un mes</span><b>${usd(ia.proyMes)}</b></div></div><p class="desc" style="margin:12px 0 0">Calculado con los precios del modelo que usa la compu. El cobro real lo ves en console.anthropic.com.</p>`);
    const porUsuario = ia.porUsuario ? `<div class="gap"></div>${caja('Gasto por usuario', `${nombrePeriodo()} · cálculo de la app con lo que procesa cada perfil (Anthropic solo da el total)`, distribucion(ia.porUsuario, usdCorto))}` : '';
    return head + filtros('comprobantes') + `<div class="kpis">${k}</div>${cajaCredito(cp)}${graf}<div class="row2">${reparto}${proy}</div>${porUsuario}`;
  },

  async gastos() {
    const head = encabezado('Gastos', 'Lo que pagás por mes para que funcionen tus mini apps');
    const [g, cp] = await Promise.all([leerGastos(), datos('cp')]);
    const cl = claudeMes(cp);
    const usdMes = g.items.filter((x) => x.moneda !== 'ARS').reduce((s, x) => s + alMes(x), 0) + (cl ? cl.porMes : 0);
    const arsMes = g.items.filter((x) => x.moneda === 'ARS').reduce((s, x) => s + alMes(x), 0);
    const k = [
      kpi('Por mes en dólares', 'money', usd(usdMes), cl ? 'Servicios + Claude API (según los últimos 30 días)' : 'Servicios en dólares'),
      kpi('Por mes en pesos', 'money', plata(arsMes), 'Servicios en pesos'),
      kpi('Claude API este mes', 'spark', cl ? usdCorto(cl.total) : '—', cl ? (cl.real ? '<span class="up">● Real de Anthropic</span>' : 'Cálculo de la app') : cp ? 'Falta que lleguen los datos' : 'Conectá Comprobantes'),
      kpi('Servicios', 'box', String(g.items.length + (cl ? 1 : 0)), 'Anotados en la lista'),
    ].join('');
    const filaClaude = cl ? `<div class="li"><span>Claude API<small>Comprobantes y facturas · se calcula solo</small></span><b>${usd(cl.porMes)} <small class="muted">/mes</small></b></div>` : '';
    const filas = g.items.map((x) => `<div class="li"><span>${esc(x.nombre)}<small>${esc(montoMoneda(x.monto, x.moneda))} por ${esc(x.cada)}${x.cada === 'año' ? ` · ${esc(montoMoneda(alMes(x), x.moneda))} por mes` : ''}</small></span><span class="li-der"><b>${esc(montoMoneda(alMes(x), x.moneda))} <small class="muted">/mes</small></b><button class="linkbtn" data-borrar-gasto="${esc(x.id)}" aria-label="Borrar ${esc(x.nombre)}">Borrar</button></span></div>`).join('');
    const sugeridos = ['Railway', 'Plan de Claude', 'Dominio', 'Firebase', 'Vercel'].filter((n) => !g.items.some((x) => x.nombre.toLowerCase() === n.toLowerCase()));
    const form = `<form class="gasto" id="form-gasto"><input name="nombre" placeholder="Qué es (ej: Railway)" required maxlength="40"><input name="monto" type="number" step="0.01" min="0" placeholder="Monto" required><select name="moneda"><option value="USD">US$</option><option value="ARS">$ pesos</option></select><select name="cada"><option value="mes">por mes</option><option value="año">por año</option></select><button class="btn">Agregar</button></form>
      ${sugeridos.length ? `<div class="chips">${sugeridos.map((n) => `<button class="chip" data-sugerido="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>` : ''}
      <p class="err" data-err-gasto></p>`;
    const donde = g.donde === 'local' ? '<p class="muted small">Se guarda en este navegador. Si conectás Comprobantes, se guarda en tu cuenta y lo ves en todos lados.</p>' : '';
    const lista = caja('Tus gastos', 'Lo de Claude API se actualiza solo. Lo demás lo anotás vos (mirá cuánto te cobra cada servicio).', `<div class="list">${filaClaude}${filas || (filaClaude ? '' : '<p class="empty">Todavía no anotaste nada.</p>')}</div><div class="gap"></div>${form}${donde}`);
    const dist = Object.fromEntries([...(cl ? [['Claude API', cl.porMes]] : []), ...g.items.filter((x) => x.moneda !== 'ARS').map((x) => [x.nombre, alMes(x)])]);
    const reparto = Object.keys(dist).length > 1 ? `<div class="gap"></div>${caja('En qué se van los dólares', 'Por mes', distribucion(dist, usd))}` : '';
    return head + `<div class="kpis">${k}</div>${lista}${reparto}`;
  },

  async stock() {
    const head = encabezado('Stock y ventas', 'Ventas, stock y pedidos de Nayes Jeans');
    const nj = await datos('nj');
    if (!nj) return head + sinDatos('nj');
    const v = calcVentas(nj, S.periodo);
    const k = [
      kpi('Ventas', 'money', plata(v.total), `${flecha(v.cambio)}${esc(nombrePeriodo())}`),
      kpi('Cantidad de ventas', 'receipt', String(v.cantidad), `${v.prendas} prendas`),
      kpi('Ticket promedio', 'bag', plata(v.ticket), 'Por venta'),
      kpi('Pedidos pendientes', 'clock', String(v.pendientes), v.pendientes ? '<span class="amber">Por entregar</span>' : '<span class="up">✓ Nada pendiente</span>'),
    ].join('');
    const bajo = v.stock.listaBajo.length ? `<div class="list">${v.stock.listaBajo.map((a) => `<div class="li"><span>${esc(a.nombre)}</span><b class="amber">${stockTot(a)} u.</b></div>`).join('')}</div>` : '<p class="empty">No hay artículos con stock bajo.</p>';
    return head + filtros('stock') + `<div class="kpis">${k}</div>` +
      caja('Ventas por día', p30(), barras(v.graf, (x) => plata(x.a))) +
      `<div class="row2">${caja('Cómo te pagan', nombrePeriodo(), distribucion(v.porPago, plata, ['var(--green)', 'var(--blue)', 'var(--violet)', 'var(--amber)']))}${caja('Estado del stock', 'Artículos activos', donaStock(v))}</div><div class="gap"></div>` +
      `<div class="row2">${caja('Para reponer', `Stock bajo (${nj.minimo} unidades o menos)`, bajo)}${caja('Pedidos pendientes', 'Por estado', distribucion(v.porEstado))}</div>`;
  },

  async comprobantes() {
    const head = encabezado('Comprobantes', 'Lo que llega al WhatsApp de Nayes');
    const cp = await datos('cp');
    if (!cp) return head + sinDatos('cp');
    const c = calcComprobantes(cp, S.periodo);
    const ia = calcIA(cp, S.periodo);
    const compu = { ok: '<span class="up">● Conectada al WhatsApp</span>', desconectada: '<span class="down">● WhatsApp desconectado</span>', apagada: '<span class="amber">● No responde hace un rato</span>', sin: '<span class="amber">● Falta conectar</span>' }[c.compu];
    const k = [
      kpi('Comprobantes', 'receipt', String(c.cantidad), `${flecha(c.cambio)}${esc(nombrePeriodo())}`),
      kpi('Cobrado', 'money', plata(c.cobrado), `Suma de ${c.asignados - c.repetidos} comprobantes ya asignados${c.cobradoUSD ? ` · aparte ${usd(c.cobradoUSD)}` : ''}${c.repetidos ? ` · ${c.repetidos} repetidos no cuentan` : ''}`),
      kpi('Para revisar', 'clock', String(c.revisar), c.revisar ? '<span class="down">↓ Necesita atención</span>' : '<span class="up">✓ Todo en orden</span>'),
      kpi('La compu', 'plug', { ok: 'Conectada', desconectada: 'Sin WhatsApp', apagada: 'Apagada', sin: '—' }[c.compu], compu),
    ].join('');
    const lista = c.ultimos.length ? `<div class="list">${c.ultimos.map((x) => `<div class="li"><span>${esc(x.pagador || 'Sin nombre')}<small>${esc(x.cuenta)} · ${hace(x.ms)}</small></span><b>${x.monto !== null && x.monto !== undefined ? plata(x.monto) : '—'}</b></div>`).join('')}</div>` : '<p class="empty">Todavía no llegó nada.</p>';
    return head + filtros('comprobantes') + `<div class="kpis">${k}</div>` +
      caja('Comprobantes por día', 'Verde: asignados a una cuenta · Violeta: para revisar', barras(c.graf, (x) => `${x.a} ok · ${x.b} para revisar`)) +
      `<div class="row2">${caja('Por cuenta', nombrePeriodo(), distribucion(c.porCuenta))}${caja('Últimos que llegaron', ia ? `Gasto en IA en el período: ${usdCorto(ia.total)}` : 'Los más nuevos primero', lista)}</div>`;
  },

  async catalogo() {
    const head = encabezado('Catálogo por mayor', 'Lo que ven tus clientes mayoristas');
    const nj = await datos('nj');
    if (!nj) return head + sinDatos('nj');
    const c = calcCatalogo(nj);
    const k = [
      kpi('Publicados', 'bag', String(c.publicados), 'En el catálogo web'),
      kpi('Con stock', 'box', String(c.con), '<span class="up">Disponibles</span>'),
      kpi('Sin stock', 'alert', String(c.sin), c.sin ? '<span class="amber">Se siguen viendo</span>' : '<span class="up">✓ Todo con stock</span>'),
      kpi('Ocultos', 'clock', String(c.ocultos), 'Activos pero sin mostrar'),
    ].join('');
    return head + filtros('catalogo') + `<div class="kpis">${k}</div>` +
      caja('Disponibilidad', 'Artículos publicados', dona([{ n: 'Con stock', v: c.con, c: 'var(--green)' }, { n: 'Sin stock', v: c.sin, c: 'var(--red)' }], c.publicados)) +
      `<p class="muted small">El catálogo se actualiza solo desde Stock y ventas.</p>`;
  },

  async asesor() {
    return encabezado('Asesor financiero', 'Gastos, presupuestos, metas y pagos') + filtros('asesor') +
      caja('Falta conectar', 'Para ver acá lo que gastaste, cuánto del presupuesto usaste, tus metas y el próximo pago, faltan tres datos', '<div class="list"><div class="li"><span>El link de la app en Vercel</span><b class="amber">Falta</b></div><div class="li"><span>Project URL de Supabase<small>Supabase → Project Settings → API</small></span><b class="amber">Falta</b></div><div class="li"><span>anon key de Supabase (es pública)<small>En el mismo lugar</small></span><b class="amber">Falta</b></div></div>');
  },

  async conexiones() {
    const fila = (f) => {
      if (DEMO) return `<div class="li"><span>${esc(FUENTES[f].nombre)}</span><b class="up">Ejemplo</b></div>`;
      const u = S.fb[f]?.user;
      return u ? `<div class="li"><span>${esc(FUENTES[f].nombre)}<small>${esc(String(u.email || '').replace('@nayes.local', ''))}</small></span><button class="linkbtn" data-salir="${f}">Salir</button></div>` : `<div class="li"><span>${esc(FUENTES[f].nombre)}</span><b class="amber">Sin conectar</b></div>`;
    };
    const pend = DEMO ? '' : Object.keys(FUENTES).filter((f) => !conectada(f)).map(pedirLogin).join('');
    return encabezado('Conexiones', 'Con qué usuario entra el panel a cada app') + caja('Apps', 'Los datos se leen con tu sesión y no se guardan en ningún lado', `<div class="list">${Object.keys(FUENTES).map(fila).join('')}<div class="li"><span>Asesor financiero<small>Supabase</small></span><b class="amber">Falta conectar</b></div></div>`) + pend;
  },
};
const p30 = () => (S.periodo === 30 ? 'Últimos 30 días' : 'Últimos 7 días');

// ---------- dibujo ----------
function renderNav() {
  $('#nav').innerHTML = PAGINAS.map((p) => p.grupo
    ? `<div class="nav-title">${esc(p.grupo)}</div>`
    : `<button class="nav-item" data-pag="${p.id}" ${S.pagina === p.id ? 'aria-current="page"' : ''}>${ico(p.icono)}<span>${esc(p.nombre)}</span>${p.fuente ? `<span class="dot ${conectada(p.fuente) ? 'on' : ''}"></span>` : p.id === 'asesor' ? '<span class="dot warn"></span>' : ''}</button>`).join('');
  const n = Object.keys(FUENTES).filter(conectada).length;
  $('#conectadas').textContent = DEMO ? 'Datos de ejemplo' : `${n} de 3 apps conectadas`;
}

let turno = 0;
async function render() {
  const mio = ++turno;
  renderNav();
  if (!$('#content').innerHTML) $('#content').innerHTML = '<p class="muted">Cargando…</p>';
  const html = await VISTAS[S.pagina]();
  if (mio !== turno) return;
  $('#content').innerHTML = html;
  const d = conectada('cp') ? await datos('cp') : null;
  const pill = $('#estado-compu');
  if (d) {
    const c = calcComprobantes(d, 1).compu;
    pill.hidden = false;
    pill.className = 'pill' + (c === 'ok' ? '' : c === 'desconectada' ? ' bad' : ' warn');
    pill.textContent = { ok: 'Compu: conectada', desconectada: 'Compu: sin WhatsApp', apagada: 'Compu: apagada', sin: 'Compu: sin conectar' }[c];
  } else pill.hidden = true;
  $('#actualizado').textContent = (DEMO ? 'Ejemplo · ' : '') + 'Actualizado ' + new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

function refrescar() {
  if (!DEMO) for (const k in S.datos) delete S.datos[k];
  render();
}

// ---------- eventos ----------
document.addEventListener('click', (e) => {
  const pag = e.target.closest('[data-pag]');
  if (pag) { S.pagina = pag.dataset.pag; history.replaceState(null, '', location.search + '#' + S.pagina); $('#content').innerHTML = ''; render(); window.scrollTo(0, 0); return; }
  const per = e.target.closest('[data-periodo]');
  if (per) { S.periodo = +per.dataset.periodo; guardar('periodo', S.periodo); render(); return; }
  const salir = e.target.closest('[data-salir]');
  if (salir) { fb(salir.dataset.salir).auth.signOut(); return; }
  if (e.target.closest('#refrescar')) { refrescar(); return; }
  const sug = e.target.closest('[data-sugerido]');
  if (sug) { const f = $('#form-gasto'); f.nombre.value = sug.dataset.sugerido; f.monto.focus(); return; }
  const borrar = e.target.closest('[data-borrar-gasto]');
  if (borrar) {
    leerGastos().then((g) => guardarGastos(g.items.filter((x) => x.id !== borrar.dataset.borrarGasto))).then(render).catch(() => alert('No se pudo borrar. Probá de nuevo.'));
    return;
  }
  if (e.target.closest('#toggle')) $('#layout').classList.toggle('cerrado');
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('#form-credito');
  if (!f) return;
  e.preventDefault();
  guardar('credito', JSON.stringify({ monto: +f.monto.value, desde: f.desde.value }));
  render();
});
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('#form-gasto');
  if (!f) return;
  e.preventDefault();
  const err = $('[data-err-gasto]');
  const nuevo = { id: Date.now().toString(36), nombre: f.nombre.value.trim(), monto: +f.monto.value, moneda: f.moneda.value, cada: f.cada.value };
  if (!nuevo.nombre || !(nuevo.monto >= 0)) return;
  err.textContent = 'Guardando…';
  try {
    const g = await leerGastos();
    await guardarGastos([...g.items, nuevo]);
    render();
  } catch (x) {
    err.textContent = 'No se pudo guardar en tu cuenta (' + (x.code || x.message) + '). Quedó guardado en este navegador.';
  }
});
document.addEventListener('submit', async (e) => {
  const form = e.target.closest('form.login');
  if (!form) return;
  e.preventDefault();
  const err = form.parentElement.querySelector('[data-err]');
  err.textContent = 'Entrando…';
  try {
    await fb(form.dataset.fuente).auth.signInWithEmailAndPassword(toMail(form.u.value), form.p.value);
  } catch (x) {
    err.textContent = x.code === 'auth/too-many-requests' ? 'Demasiados intentos, esperá un rato.' : x.code === 'auth/network-request-failed' ? 'Sin internet.' : 'Usuario o contraseña incorrectos.';
  }
});

// ---------- arranque ----------
(function iniciar() {
  if (DEMO) { render(); return; }
  if (typeof firebase === 'undefined') { $('#content').innerHTML = '<p class="muted">No se pudo cargar. Revisá la conexión y recargá.</p>'; return; }
  let faltan = Object.keys(FUENTES).length;
  for (const f of Object.keys(FUENTES)) {
    const x = fb(f);
    x.auth.onAuthStateChanged((u) => {
      x.user = u;
      delete S.datos[f];
      delete S.error[f];
      if (faltan > 0 && --faltan > 0) return; // primer dibujo cuando ya se sabe de todas
      render();
    });
  }
  setInterval(refrescar, 5 * 60 * 1000);
})();
