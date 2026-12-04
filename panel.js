// Panel de mini apps: lee las estadísticas de cada app directo desde el navegador,
// con el usuario de cada una. Las claves de Firebase de abajo son públicas por diseño
// (la seguridad la dan el login y las reglas de Firestore). No hay claves secretas acá.

const FUENTES = {
  'nayes-jeans': {
    nombre: 'Stock y ventas',
    firebase: {
      apiKey: 'AIzaSyBivERy0Jcng2pFMuzBznS_9yRmh7XKZMo',
      authDomain: 'nayes-jeans.firebaseapp.com',
      projectId: 'nayes-jeans',
      appId: '1:719262175009:web:1acddec2905094df82b860',
    },
  },
  comprobantes: {
    nombre: 'Comprobantes',
    firebase: {
      apiKey: 'AIzaSyBEGW7kHyvEJIXu3csVYfibX3iDy55rZR8',
      authDomain: 'nayes-comprobantes.firebaseapp.com',
      projectId: 'nayes-comprobantes',
      appId: '1:1077253473925:web:760f2e8157013e83934bec',
    },
  },
  // El Asesor usa Supabase: se completa con la Project URL y la anon key (públicas).
  asesor: { nombre: 'Asesor financiero', supabase: null },
};

const DEMO = new URLSearchParams(location.search).has('demo');
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = (x) => Number(x) || 0;
const plata = (n) => {
  n = N(n);
  if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' M';
  return '$' + Math.round(n).toLocaleString('es-AR');
};
const diaKey = (d) => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hoyKey = () => diaKey(new Date());
const inicioMes = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); };
const haceDias = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const hace = (ms) => {
  const s = (Date.now() - ms) / 1000;
  if (s < 90) return 'recién';
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400);
  return d === 1 ? 'ayer' : `hace ${d} días`;
};
const toMail = (u) => { u = String(u || '').trim().toLowerCase().replace(/\s+/g, ''); return u.includes('@') ? u : u + '@nayes.local'; };

// ---------- Firebase: una "app" por proyecto, con su propio login ----------
const FB = {};
function fb(fuente) {
  if (!FB[fuente]) {
    const app = firebase.initializeApp(FUENTES[fuente].firebase, fuente);
    FB[fuente] = { auth: app.auth(), db: app.firestore(), user: undefined };
  }
  return FB[fuente];
}

// ---------- Cálculo de estadísticas ----------
const stockTot = (a) => {
  let t = 0;
  for (const v of Object.values(a.stock || {})) t += N(v);
  for (const dep of Object.values(a.sd || {})) for (const v of Object.values(dep || {})) t += N(v);
  return t;
};

async function datosNayesJeans() {
  const { db } = fb('nayes-jeans');
  const desde = new Date(Math.min(inicioMes(), haceDias(6))).toISOString();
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

function statsStock(d) {
  const hoy = hoyKey(), mes = diaKey(inicioMes()).slice(0, 7);
  const tot = (v) => N(v.total) + N(v.sena);
  const deHoy = d.ventas.filter((v) => diaKey(v.fecha) === hoy);
  const delMes = d.ventas.filter((v) => diaKey(v.fecha).slice(0, 7) === mes);
  const dias = [...Array(7)].map((_, i) => {
    const k = diaKey(haceDias(6 - i));
    return { k, t: d.ventas.filter((v) => diaKey(v.fecha) === k).reduce((s, v) => s + tot(v), 0) };
  });
  const activos = d.articulos.filter((a) => a.activo !== false);
  return {
    hoy: deHoy.reduce((s, v) => s + tot(v), 0),
    mes: delMes.reduce((s, v) => s + tot(v), 0),
    prendasMes: delMes.reduce((s, v) => s + N(v.unidades), 0),
    dias,
    stockBajo: activos.filter((a) => stockTot(a) <= d.minimo).length,
    pendientes: d.pedidos.filter((p) => !['Entregado', 'Cancelado'].includes(p.estado)).length,
  };
}

function statsCatalogo(d) {
  const pub = d.articulos.filter((a) => a.activo !== false && a.catalogo !== false && a.nombre);
  return { publicados: pub.length, sinStock: pub.filter((a) => stockTot(a) <= 0).length };
}

async function datosComprobantes() {
  const { db, user } = fb('comprobantes');
  const base = `espacios/${user.uid}`;
  const [lista, estado] = await Promise.all([
    db.collection(`${base}/comprobantes`).where('ms', '>=', haceDias(29).getTime()).orderBy('ms', 'desc').get(),
    db.doc(`${base}/datos/estado`).get(),
  ]);
  return { comprobantes: lista.docs.map((x) => x.data()), estado: estado.data() || null };
}

function statsComprobantes(d) {
  const hoy = hoyKey();
  const deHoy = d.comprobantes.filter((c) => diaKey(c.ms) === hoy);
  const validos = (c) => !['desconocidos', 'descartados'].includes(c.destino);
  const e = d.estado;
  const prendida = e && Date.now() - N(e.visto) < 3 * 60 * 1000;
  return {
    hoy: deHoy.length,
    cobradoHoy: deHoy.filter(validos).reduce((s, c) => s + N(c.monto), 0),
    revisar: d.comprobantes.filter((c) => c.destino === 'desconocidos').length,
    compu: !e ? 'sin' : !prendida ? 'apagada' : e.estado === 'conectado' ? 'ok' : 'desconectada',
    ultimo: d.comprobantes[0]?.ms || null,
  };
}

// ---------- Datos de ejemplo (?demo) ----------
const EJEMPLO = {
  stock: { hoy: 184500, mes: 2140000, prendasMes: 137, dias: [40, 65, 30, 80, 55, 70, 90].map((t, i) => ({ k: diaKey(haceDias(6 - i)), t: t * 3000 })), stockBajo: 6, pendientes: 3 },
  catalogo: { publicados: 84, sinStock: 5 },
  comprobantes: { hoy: 12, cobradoHoy: 356000, revisar: 2, compu: 'ok', ultimo: Date.now() - 600000 },
};

// ---------- Tarjetas ----------
const kpi = (label, valor) => `<div class="kpi"><span>${esc(label)}</span><strong>${esc(valor)}</strong></div>`;
const DIAS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

const VISTAS = {
  stock: (s) => {
    const max = Math.max(1, ...s.dias.map((x) => x.t));
    return `<div class="kpis">${kpi('Ventas hoy', plata(s.hoy))}${kpi('Ventas del mes', plata(s.mes))}${kpi('Prendas del mes', s.prendasMes)}</div>
      <div class="spark" style="height:44px" title="Ventas de los últimos 7 días">${s.dias.map((x) => `<i style="height:${Math.round((x.t / max) * 100)}%" title="${x.k}: ${plata(x.t)}"></i>`).join('')}</div>
      <div class="days">${s.dias.map((x) => `<span>${DIAS[new Date(x.k + 'T12:00').getDay()]}</span>`).join('')}</div>
      <p class="notes">${s.stockBajo ? `<span class="warn">⚠ ${s.stockBajo} artículos con stock bajo</span>` : '<span class="ok">✓ Stock bien</span>'}<span>· ${s.pendientes} pedidos pendientes</span></p>`;
  },
  catalogo: (s) => `<div class="kpis">${kpi('Publicados', s.publicados)}${kpi('Sin stock', s.sinStock)}${kpi('Con stock', s.publicados - s.sinStock)}</div>
      <p class="notes"><span>Se actualiza solo desde Stock y ventas.</span></p>`,
  comprobantes: (s) => {
    const compu = { ok: '<span class="ok">● Compu conectada al WhatsApp</span>', desconectada: '<span class="bad">● WhatsApp desconectado</span>', apagada: '<span class="warn">● Compu apagada</span>', sin: '<span class="warn">● Falta conectar la compu</span>' }[s.compu];
    return `<div class="kpis">${kpi('Llegaron hoy', s.hoy)}${kpi('Cobrado hoy', plata(s.cobradoHoy))}${kpi('Para revisar', s.revisar)}</div>
      <p class="notes">${compu}${s.ultimo ? `<span>· Último ${hace(s.ultimo)}</span>` : ''}</p>`;
  },
};

function loginForm(fuente) {
  return `<form class="login" data-fuente="${fuente}">
      <input name="u" placeholder="Usuario" autocomplete="username" required>
      <input name="p" type="password" placeholder="Contraseña" autocomplete="current-password" required>
      <button class="btn">Entrar</button>
    </form><p class="msg" data-err>${fuente === 'nayes-jeans' ? 'El mismo usuario de Stock y ventas.' : 'El mismo usuario de la app de Comprobantes.'}</p>`;
}

function tarjeta(app) {
  return `<article class="card" id="app-${esc(app.id)}">
      <div class="top"><span class="icon" aria-hidden="true">${esc(app.icono)}</span><h2>${esc(app.nombre)}</h2>
        <a class="btn" href="${esc(app.url || '#')}" target="_blank" rel="noopener" ${app.url ? '' : 'aria-disabled="true"'}>Abrir</a></div>
      <div class="body"><p class="msg">Cargando…</p></div>
    </article>`;
}

async function pintar(app) {
  const body = $(`#app-${app.id} .body`);
  const f = app.datos;
  if (DEMO && EJEMPLO[app.id]) return (body.innerHTML = VISTAS[app.id](EJEMPLO[app.id]));
  if (f === 'asesor' || !FUENTES[f]?.firebase) {
    body.innerHTML = `<p class="msg">Para ver tus gastos, presupuesto y metas acá falta conectar el Asesor (Supabase).</p>`;
    return;
  }
  const { user } = fb(f);
  if (user === undefined) return;
  if (!user) return (body.innerHTML = loginForm(f));
  try {
    if (f === 'nayes-jeans') {
      cache.nj ||= datosNayesJeans();
      const d = await cache.nj;
      body.innerHTML = VISTAS[app.id](app.id === 'catalogo' ? statsCatalogo(d) : statsStock(d));
    } else if (f === 'comprobantes') {
      body.innerHTML = VISTAS.comprobantes(statsComprobantes(await datosComprobantes()));
    }
    body.insertAdjacentHTML('beforeend', `<button class="salir" data-salir="${f}">Salir de ${esc(FUENTES[f].nombre)}</button>`);
  } catch (e) {
    console.error(e);
    body.innerHTML = `<p class="msg bad">No pude leer los datos (${esc(e.code || e.message)}).</p>`;
  }
}

let APPS = [];
const cache = {};

async function refrescar() {
  for (const k in cache) delete cache[k];
  await Promise.all(APPS.map(pintar));
  $('#actualizado').textContent = (DEMO ? 'Datos de ejemplo · ' : '') + 'Actualizado ' + new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('form.login');
  if (!form) return;
  e.preventDefault();
  const err = form.nextElementSibling;
  err.textContent = 'Entrando…';
  try {
    await fb(form.dataset.fuente).auth.signInWithEmailAndPassword(toMail(form.u.value), form.p.value);
  } catch (x) {
    err.textContent = x.code === 'auth/too-many-requests' ? 'Demasiados intentos, esperá un rato.' : 'Usuario o contraseña incorrectos.';
  }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-salir]');
  if (b) fb(b.dataset.salir).auth.signOut();
});

(async function iniciar() {
  try { APPS = await (await fetch('apps.json', { cache: 'no-store' })).json(); }
  catch { $('#apps').innerHTML = '<p class="msg">No pude leer apps.json.</p>'; return; }
  $('#apps').innerHTML = APPS.map(tarjeta).join('');
  if (DEMO) return refrescar();
  APPS.filter((a) => !FUENTES[a.datos]?.firebase).forEach(pintar);
  for (const f of Object.keys(FUENTES).filter((k) => FUENTES[k].firebase)) {
    const x = fb(f);
    x.auth.onAuthStateChanged((u) => {
      x.user = u;
      delete cache.nj;
      APPS.filter((a) => a.datos === f).forEach(pintar);
    });
  }
  // Se refresca solo cada 5 minutos mientras está abierto.
  setInterval(refrescar, 5 * 60 * 1000);
  $('#actualizado').textContent = 'Actualizado ' + new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
})();
