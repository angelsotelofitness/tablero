// Pestaña "Booking funnel" de la página ASF (15 nov 2026, pedido de Angel).
// Junta, solo leyendo: el gasto de la campaña en Meta (cuenta de anuncios) y el pipeline "0BH | Closers" de Funnel Center.
// Angel maneja todo desde el CRM; aquí solo se cuenta. Nunca escribe en Meta ni en Funnel Center.
// Guarda solo el nombre de la oportunidad (para el tablero de prospectos, desde el 20 nov 2026), nunca teléfonos ni correos;
// además ids de oportunidad, fechas, etapas y si es calificado. Todo en datos/ (fuera de GitHub).
// Las llaves nunca se imprimen.
const fs = require('fs'), path = require('path');

const HQ = path.join(__dirname, '..', '..');
const SET = path.join(HQ, 'ventas', 'automatizaciones', 'setting-automatico');
const META = path.join(HQ, '..', 'reels-edicion', 'herramientas', 'meta', 'meta.json');
const CUENTA = 'act_1662873928381176';
const PIPELINE = 'Zj3JlevCXwrDx7Mw3WC7'; // 0BH | Closers
const CAMPO_INVERSION = 'pXmmCRDluUIGOyvslFwY';
// Versión en la nube (12 dic 2026, tablero en el celular): `compartido/tablero-nube/` pone aquí las llaves y calendarios
// antes de cargar este archivo (global.ASF_NUBE = { meta: {version, llaveUsuario}, lc, loc, funnel }). En la PC no existe.
const NUBE = global.ASF_NUBE || null;

// Etapas del pipeline "0BH | Closers" (leídas el 15 nov 2026)
const E = {
  lead: '3f81c227-e37b-41f2-9735-3b4c2c121ba3', qb: '70e75e46-e28e-456f-a037-f78523cca46e', agendadaCloser: 'c40e344a-b0dd-47d4-bda4-79671da3164c',
  confirmada: '4e1935ec-0151-495f-a8f4-72586b187e0a', tenida: '7f094899-9cb2-462b-aaa7-61f557bf5503',
  noAsiste: 'b3e4d47b-9b2b-4c3e-a6ec-c6fe03bfec66', reagendado: 'abd1d41b-7db2-4663-b2ce-02a617d5652d',
  segAgendado: '3f191de1-21b4-439f-868a-fbd68523aea4', segResponde: '50121910-d623-40b9-9c38-9b7f11824045', segNoRta: '48293b71-f694-47a7-83dc-1b187bb3ecdf',
  segDinero: '52ca6c4a-0f9a-4676-b71f-80d9665b0518', segPago: '768c3cd8-d768-47cc-85dc-6c599aab2413',
  reserva: 'df089211-c39a-4c76-a750-8d316cbd8613', pagando: 'cbb82a6f-e1ec-4c17-b193-4aeab661d9f0', atrasada: '9e310021-2ca5-481d-b0c6-9a6e29ca9b01',
  contado: 'c53940e9-4e45-4b4d-838c-63383e72465f', cuotasPagas: '9cbc7eb5-1942-4dba-b9cb-2d01df805b0e', renovar: 'bd563939-f7bc-4488-bc75-e62fb316c6a1',
  cancela: 'ef5c8f98-8bab-4dec-8637-f1c8453d4fbc', noAplica: '314f7094-9f7c-4911-937d-8117b0566ba4', noDinero: '4686e854-2239-4b7f-a3af-119aed103632',
  noResponde: 'e9adb173-a418-412b-8cb1-8c4ab81e986f', perdida: '64a52291-a64d-4bb2-89c0-69d15ef1bae4',
  pendienteOferta: '2b8011f3-a9ed-4967-9087-d220d3233a49', // asistió, la oferta va en una segunda sesión (Angel, 19 nov 2026)
  // Recuperación (Angel, 30 nov 2026): "No Asiste" y "Cancela" pasaron a "No Show (día 1-4)" y "Cancelada (día 1-4)";
  // estas dos son los días 5 a 7 y cuentan igual que las de días 1-4
  noAsiste57: '965be343-419d-4407-8c7f-bc8753194ec9', cancela57: 'ff78b8b0-33e1-491a-a2cc-2f8c5ff03add',
  // Después del día 7 (antes "Free For All"). Sigue contando como no show porque el historial guarda que pasó por No Show
  nutricion: 'a1ea614b-637f-46e8-8c67-f29b97d8207a',
  // Leídas el 12 dic 2026, para separar a los leads que no llegan a MQB (descalificado / sin contacto; funnel-vista.js `contactoDe`)
  whatsappInbound: 'bae3fcd5-1ed9-4630-9a21-944f89a3f4b5', enOutbound: 'd1b263fb-b231-4ca9-b53b-7a0209e94baa',
  downsell: 'ff4eb7c4-ab86-4a90-b793-e6943a41e813', noCerroDownsell: '3333beee-be03-4554-9149-d0dc4615d581',
  reembolso: '29079c54-69b4-406c-82fd-e5b454d29794',
};
const NO_SHOW = [E.noAsiste, E.noAsiste57];
const CANCELA = [E.cancela, E.cancela57];
// Lógica de Angel (19 nov 2026):
// Lead = no pasó el filtro de dinero (Angel le marca; si califica lo agenda y lo pasa a Llamada Confirmada) ·
// Quality Booking = pasó el formulario y agendó, falta confirmar · No Responde = calificado, ya pasó su llamada sin contestar ·
// Llamada Confirmada (también agendas manuales y de WhatsApp) · Re Agendado = movió antes de la llamada o tras no llegar ·
// No Asiste = no llegó · Pendiente de Oferta = asistió, sin oferta todavía · Reserva / Deposito ·
// Cerrada (Cuotas Pagas) = plan de pagos · Cerrada (Pago De Contado).
const VENTA = [E.pagando, E.atrasada, E.contado, E.cuotasPagas, E.renovar];
const OFERTA = [E.segAgendado, E.segResponde, E.segNoRta, E.segDinero, E.segPago, E.reserva, ...VENTA]; // después de la llamada, con oferta
const TENIDA = [E.tenida, E.pendienteOferta, ...OFERTA];
const CONFIRMADA = [E.confirmada, ...TENIDA];
const NOMBRE_ETAPA = Object.fromEntries(Object.entries(E).map(([k, v]) => [v, k]));

const leerJson = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const diaCDMX = (iso) => new Date(iso).toLocaleDateString('sv', { timeZone: 'America/Mexico_City' });

// ---- Meta: gasto por día y por anuncio de las campañas del booking funnel ----
// campana = regex del nombre; desdeMin = no pedir días antes de esta fecha (la campaña de DM reusa el nombre de las viejas)
async function leerMeta(cfg, campana = cfg.campana, desdeMin = null) {
  const meta = NUBE ? { llavePagina: NUBE.meta.llaveUsuario, ...NUBE.meta } : leerJson(META, null);
  if (!meta) throw new Error('Falta meta.json');
  const limpiar = (s) => String(s).split(meta.llavePagina).join('<llave>').split(meta.llaveUsuario).join('<llave>');
  const get = async (ruta, params) => {
    const u = new URL(`https://graph.facebook.com/${meta.version}/${ruta}`);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    u.searchParams.set('access_token', meta.llaveUsuario);
    const j = await (await fetch(u)).json();
    if (j.error) throw new Error(limpiar(`Meta ${ruta.split('/').pop()}: ${j.error.message}`));
    return j;
  };
  const re = new RegExp(campana, 'i');
  const { data: camps } = await get(`${CUENTA}/campaigns`, { fields: 'id,name,effective_status,created_time,daily_budget', limit: '100' });
  const hoyMx = new Date().toLocaleDateString('sv', { timeZone: 'America/Mexico_City' });
  // Con desdeMin, solo las campañas creadas desde esa fecha o activas (las viejas de DM pausadas llevan el mismo nombre)
  const mias = camps.filter((c) => re.test(c.name) && (!desdeMin || c.created_time.slice(0, 10) >= desdeMin || c.effective_status === 'ACTIVE'));
  if (!mias.length || (desdeMin && desdeMin > hoyMx)) return { campanas: mias.map((c) => ({ nombre: c.name, estado: c.effective_status, creada: c.created_time.slice(0, 10) })), dias: {}, anuncios: [], anunciosDia: [] };
  let desde = mias.map((c) => c.created_time.slice(0, 10)).sort()[0];
  if (desdeMin && desdeMin > desde) desde = desdeMin;
  const hasta = new Date().toLocaleDateString('sv', { timeZone: 'America/Mexico_City' });
  const rango = JSON.stringify({ since: desde, until: hasta });
  const filtro = JSON.stringify([{ field: 'campaign.id', operator: 'IN', value: mias.map((c) => c.id) }]);
  const agendasMeta = (acc) => (acc || []).filter((a) => /schedule/i.test(a.action_type)).reduce((m, a) => Math.max(m, Number(a.value || 0)), 0);
  const dias = {};
  let url = `${CUENTA}/insights`, p = { level: 'account', time_range: rango, time_increment: '1', filtering: filtro, fields: 'spend,impressions,inline_link_clicks,actions', limit: '200' };
  const r1 = await get(url, p);
  for (const d of r1.data) dias[d.date_start] = { gasto: Number(d.spend || 0), impresiones: Number(d.impressions || 0), clics: Number(d.inline_link_clicks || 0), agendasMeta: agendasMeta(d.actions) };
  const r2 = await get(`${CUENTA}/insights`, { level: 'ad', time_range: rango, filtering: filtro, fields: 'ad_id,ad_name,adset_name,spend,impressions,inline_link_clicks,cpm,actions', limit: '100' });
  const anuncios = r2.data.map((a) => ({ id: a.ad_id, nombre: a.ad_name, conjunto: a.adset_name || null, gasto: Number(a.spend || 0), impresiones: Number(a.impressions || 0), clics: Number(a.inline_link_clicks || 0), cpm: Number(a.cpm || 0), agendasMeta: agendasMeta(a.actions) }));
  // Por anuncio y por día, para ver cada semana por separado (25 nov 2026)
  const r3 = await get(`${CUENTA}/insights`, { level: 'ad', time_range: rango, time_increment: '1', filtering: filtro, fields: 'ad_id,ad_name,adset_name,spend,impressions,inline_link_clicks,actions', limit: '500' });
  const anunciosDia = r3.data.map((a) => ({ id: a.ad_id, nombre: a.ad_name, conjunto: a.adset_name || null, dia: a.date_start, gasto: Number(a.spend || 0), impresiones: Number(a.impressions || 0), clics: Number(a.inline_link_clicks || 0), agendasMeta: agendasMeta(a.actions) }));
  return { anunciosDia, campanas: mias.map((c) => ({ nombre: c.name, estado: c.effective_status, creada: c.created_time.slice(0, 10), presupuestoDia: c.daily_budget ? Number(c.daily_budget) / 100 : null })), dias, anuncios };
}

// ---- Funnel Center: oportunidades del calendario del funnel en "0BH | Closers" ----
async function leerCRM(cfg, historial, metaDM, eventos) {
  const DMC = cfg.dm || {};
  const TOKEN = NUBE ? NUBE.lc : fs.readFileSync(path.join(SET, 'datos', 'token-leadconnector.txt'), 'utf8').trim();
  const LOC = NUBE ? NUBE.loc : leerJson(path.join(SET, 'config.json'), {}).leadconnector.ubicacion;
  const api = async (ruta) => {
    const r = await fetch(`https://services.leadconnectorhq.com/${ruta}`, { headers: { Authorization: `Bearer ${TOKEN}`, Version: '2021-07-28', Accept: 'application/json' } });
    const t = await r.text();
    if (!r.ok) throw new Error(`Funnel Center ${r.status} en ${ruta.split('?')[0]}`);
    return JSON.parse(t);
  };
  const opps = [];
  for (let pag = 1; pag <= 20; pag++) {
    const o = await api(`opportunities/search?location_id=${LOC}&pipeline_id=${PIPELINE}&limit=100&page=${pag}`);
    opps.push(...(o.opportunities || []));
    if (!o.opportunities || o.opportunities.length < 100) break;
  }
  // Agendas que Angel hace a mano (Angel, 19 nov 2026): su oportunidad no trae la fuente del formulario,
  // pero su cita sí está en el calendario del funnel; también cuentan
  const enCalendario = new Set(), ultimaLlamada = {}, citas = {}, canceladas = {}, deOrganico = new Set();
  try {
    const cal = NUBE ? NUBE.funnel : leerJson(path.join(__dirname, '..', 'whatsapp', 'config.json'), {}).FUNNEL || {};
    // También el calendario de DM (8 dic 2026): fecha de llamada, canceladas y no shows de los leads de Ads a DM
    const dmCal = ((cal.otrosCalendarios || []).find((c) => c.origen === 'dm') || {}).id;
    // Y el orgánico (link del perfil, 9 dic 2026): sus leads salen aparte como orgánico y nunca en los números de anuncios
    const orgCal = ((cal.otrosCalendarios || []).find((c) => c.origen === 'organico') || {}).id;
    for (const calId of [cal.calendario, dmCal, orgCal].filter(Boolean)) {
      const r = await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=${LOC}&calendarId=${calId}&startTime=${Date.now() - 90 * 864e5}&endTime=${Date.now() + 30 * 864e5}`, { headers: { Authorization: `Bearer ${TOKEN}`, Version: '2021-04-15', Accept: 'application/json' } });
      if (r.ok) for (const e of (await r.json()).events || []) if (!e.deleted) {
        if (calId === orgCal) deOrganico.add(e.contactId);
        enCalendario.add(e.contactId);
        if (!['cancelled', 'invalid'].includes(String(e.appointmentStatus || '').toLowerCase())) (citas[e.contactId] = citas[e.contactId] || []).push(Date.parse(String(e.startTime).replace(' ', 'T')));
        else (canceladas[e.contactId] = canceladas[e.contactId] || []).push(Date.parse(String(e.startTime).replace(' ', 'T')));
        if (!['cancelled', 'invalid'].includes(String(e.appointmentStatus || '').toLowerCase()))
          ultimaLlamada[e.contactId] = Math.max(ultimaLlamada[e.contactId] || 0, Date.parse(String(e.startTime).replace(' ', 'T')));
      }
    }
  } catch (e) { /* si falla, se cuentan solo las del formulario */ }
  const ahora = new Date().toISOString();
  // Anuncio de los que escribieron por WhatsApp: clic al botón de la página (whatsapp/clics-whatsapp.js, 10 dic 2026)
  // En la nube llega cifrado desde la PC (lo arma el motor de WhatsApp al unir el mensaje con su clic)
  const clicsWa = NUBE ? NUBE.clicsWa || {} : leerJson(path.join(__dirname, '..', 'whatsapp', 'clics-atribucion.json'), {});
  for (const [id, c] of Object.entries(clicsWa)) if (c.origen === 'organico') deOrganico.add(id);
  const lista = [];
  for (const x of opps) {
    // También los de WhatsApp que Angel pasa a Llamada Confirmada aunque su cita no esté en el calendario del funnel
    // Los demás (formulario sin capacidad económica, sin cita) solo salen en el tablero de prospectos, no en los números
    const visto = historial[x.id] || { etapas: {} };
    const sinAgenda = !!cfg.fuenteOportunidad && x.source !== cfg.fuenteOportunidad && !enCalendario.has(x.contactId)
      && !estadoOpp(x, visto).pasoConfirmada;
    const h = historial[x.id] || (historial[x.id] = { etapas: {} });
    if (!h.etapas[x.pipelineStageId]) h.etapas[x.pipelineStageId] = ahora;
    const esDM = /^dm/i.test(String(x.source || ''));
    if (h.calificado == null || h.inversion == null || (esDM && h.dmFuente == null)) {
      let tags = x.contact && x.contact.tags, campos = null;
      const c = (await api(`contacts/${x.contactId}`)).contact || {};
      tags = c.tags || tags || [];
      campos = c.customFields || [];
      const inv = campos.find((f) => f.id === CAMPO_INVERSION);
      const bajas = tags.map((t) => String(t).toLowerCase());
      h.calificado = bajas.includes(String(cfg.tagCalificado).toLowerCase());
      h.inversion = inv ? String(inv.value || '') : '';
      // De dónde llegó el DM (etiquetas que pone el bot de setting): "fuente: ads dm", "cta: altura", "anuncio dm: altura"
      if (esDM) {
        const tag = (p) => (bajas.find((t) => t.startsWith(p)) || '').slice(p.length).trim();
        h.dmFuente = tag('fuente:') || null; // sin etiqueta todavía: se vuelve a leer en la siguiente vuelta
        h.dmPalabra = tag('anuncio dm:') || tag('cta:') || '';
      }
    }
    // Anuncio = la última visita (isLast), la que llenó el formulario y agendó; no la primera (Angel, 1 dic 2026: Carlos vio
    // primero un anuncio de V2/TF y agendó desde 3.Ad3). Si la última no trae UTM, la más reciente que sí traiga.
    const conUtm = (x.attributions || []).filter((a) => a.utmContent || a.utmCampaign || a.adName);
    // Anuncio que el lead dijo en la llamada (funnel-config.json anuncioManual; Angel, 2 dic 2026) manda sobre el CRM
    const man = (cfg.anuncioManual || {})[x.id];
    let attr = man ? { utmContent: man.anuncio, utmMedium: man.conjunto } : conUtm.find((a) => a.isLast) || conUtm[conUtm.length - 1] || {};
    // Quien dio clic en dos anuncios puede traer los dos en el mismo link: primero el del clic nuevo y pegado atrás el de su
    // visita anterior. Funnel Center se queda con el segundo (el viejo); el bueno es el primero (Joel Reyes, 10 dic 2026)
    if (!man && attr.pageUrl) {
      const q = new URLSearchParams(String(attr.pageUrl).split('?').slice(1).join('?'));
      const cs = q.getAll('utm_content');
      if (new Set(cs).size > 1) attr = Object.assign({}, attr, { utmContent: cs[0], utmMedium: q.getAll('utm_medium')[0] || attr.utmMedium });
    }
    const wa = clicsWa[x.contactId];
    if (!man && !attr.utmContent && !attr.adName && wa && wa.origen !== 'organico' && wa.anuncio) attr = { utmContent: wa.anuncio, utmMedium: wa.conjunto };
    let est = estadoOpp(x, h);
    // Re Agendado con la llamada ya pasada y sin asistir = no llegó (Angel lo pasa directo a Re Agendado; 19 nov 2026).
    // Se guarda como si hubiera pasado por No Asiste para que no se pierda cuando la cita cambie de fecha.
    if (x.pipelineStageId === E.reagendado && !est.asistio && !est.noAsiste && ultimaLlamada[x.contactId] && ultimaLlamada[x.contactId] < Date.now() - 36e5) {
      h.etapas[E.noAsiste] = ahora;
      est = estadoOpp(x, h);
    }
    // Confirmada y su cita cancelada (sin otra cita activa) = no show, aunque haya avisado (Angel, 26 nov 2026). Se guarda
    // como No Asiste para que siga contando si después reagenda.
    const soloCancelada = !citas[x.contactId] && !!canceladas[x.contactId];
    if (soloCancelada && est.confirmada && !est.asistio && !est.noAsiste) {
      h.etapas[E.noAsiste] = ahora;
      est = estadoOpp(x, h);
    }
    if (est.noAsiste && soloCancelada) est.canceloCita = true;
    // Ads a DM (Angel, 8 dic 2026): DM que llegó por la palabra de un anuncio, desde que arrancó la campaña de DM.
    // El anuncio es el de Meta cuyo nombre termina en esa palabra ("Exitoso A1 G1 H01 SEL v3 ALTURA"); su conjunto, el de Meta.
    const diaOpp = diaCDMX(x.createdAt);
    const dmAnuncio = esDM && (x.source === 'DM Anuncio' || h.dmFuente === 'ads dm') && (!DMC.inicio || diaOpp >= DMC.inicio);
    let adDM = null;
    if (dmAnuncio) {
      const pal = String(h.dmPalabra || '').toUpperCase();
      const ad = pal && ((metaDM && metaDM.anuncios) || []).find((a) => String(a.nombre || '').trim().split(/\s+/).pop().toUpperCase() === pal);
      adDM = ad ? { anuncio: ad.nombre, conjunto: ad.conjunto } : { anuncio: pal ? `Palabra ${pal}` : 'Sin palabra', conjunto: null };
    }
    lista.push({
      id: x.id,
      // Nombre y fecha de llamada para el tablero de prospectos (Angel, 20 nov 2026). Solo en datos/ (fuera de GitHub), página local
      nombre: String(x.name || '').split('|')[0].trim().slice(0, 60),
      llamada: ultimaLlamada[x.contactId] ? new Date(ultimaLlamada[x.contactId]).toISOString() : soloCancelada ? new Date(Math.max(...canceladas[x.contactId])).toISOString() : null,
      diaLlamada: diaDeLlamada(est, h, citas[x.contactId] || canceladas[x.contactId]),
      sinAgenda,
      creada: x.createdAt,
      dia: diaCDMX(x.createdAt),
      // MQB = etiqueta "calificado" del formulario, o que Angel lo confirmó tras hablar con él (agenda manual o
      // rescatado que sí tenía presupuesto; Angel, 19 nov 2026)
      // Excepción: los ids de noMqb en funnel-config.json, que Angel marcó como no calificados (la IA del triaje los confirmó; 2 dic 2026)
      // descalificados (Angel, 13 dic 2026): lead del anuncio que Angel descalificó al hablarle y agendó en el calendario
      // orgánico (para no mandar el perfil a la API de Meta). Cuenta como lead de su anuncio, descalificado, nunca MQB.
      calificado: (cfg.noMqb || []).includes(x.id) || (cfg.descalificados || []).includes(x.id) ? false : !!h.calificado || !!est.pasoConfirmada,
      desc: (cfg.descalificados || []).includes(x.id) || undefined,
      manual: x.source !== cfg.fuenteOportunidad,
      inversion: h.inversion,
      ...est,
      // Anuncio y conjunto de la última visita (utm_content y utm_medium del link del anuncio; 1 dic 2026).
      // Sin anuncio: origen dice por dónde llegó (WhatsApp, Instagram, a mano o la página sin UTM)
      anuncio: adDM ? adDM.anuncio : attr.utmContent || attr.adName || null,
      conjunto: adDM ? adDM.conjunto : attr.utmContent ? (attr.utmMedium || null) : null,
      // DM = otra campaña (Angel, 2 dic 2026): el bot de setting crea su oportunidad con fuente "DM Instagram" desde el 1 dic;
      // antes se ven por la visita de Instagram sin anuncio. La página los saca de los números del funnel.
      // Desde el 8 dic 2026: 'dmAnuncio' = Ads a DM (su propia vista); 'instagram' = DM orgánico
      origen: dmAnuncio ? 'dmAnuncio' : esDM || (deOrganico.has(x.contactId) && !(cfg.descalificados || []).includes(x.id)) ? 'instagram' : attr.utmContent || attr.adName ? 'anuncio' : x.source === 'WhatsApp' ? 'whatsapp'
        : (x.attributions || []).some((a) => a.medium === 'instagram') ? 'instagram' : (x.attributions || []).length ? 'sinUtm' : 'manual',
      // Lo que de verdad se cobró en la llamada: campo "Cobrado en la llamada" de la oportunidad (Angel, 3 dic 2026). null = sin monto
      cobrado: cobradoDe(x, cfg.campoCobrado),
      // Por dónde pasó en la página antes de agendar o escribir (recorrido.js, 10 dic 2026)
      recorrido: eventos ? require('./recorrido.js').dePersona(eventos, x, wa) : null,
      estado: x.status,
    });
  }
  return lista;
}

// Campo "Cobrado en la llamada" (Moneda) de la oportunidad; null si está vacío. También lo usa funnel-bookings.js
function cobradoDe(x, id) {
  const f = id && (x.customFields || []).find((c) => c.id === id);
  const v = f ? (f.fieldValueNumber ?? f.fieldValue ?? f.value) : null;
  return v === null || v === undefined || v === '' || !isFinite(Number(v)) ? null : Number(v);
}

// Día en que cuenta su llamada (vista por semana, 25 nov 2026). Con resultado (asistió o no llegó): la última cita que ya había
// empezado cuando la oportunidad entró a esa etapa, así una continuación o segunda sesión no la mueve de semana.
// Sin resultado: su cita más reciente. La historia de etapas trae la primera vez que se vio cada una.
function diaDeLlamada(est, h, citas) {
  const l = (citas || []).filter((t) => t > 0).sort((a, b) => a - b);
  const con = est.asistio ? TENIDA : est.noAsiste ? NO_SHOW : null;
  if (!con) return l.length ? diaCDMX(l[l.length - 1]) : null;
  const visto = Math.min(...con.map((s) => Date.parse((h.etapas || {})[s] || '')).filter((t) => t > 0));
  if (!isFinite(visto)) return l.length ? diaCDMX(l[0]) : null;
  const antes = l.filter((t) => t <= visto);
  return diaCDMX(antes.length ? antes[antes.length - 1] : l.length ? l[0] : visto);
}

// Qué pasó con una oportunidad, con su etapa actual y las que ya se vieron (h.etapas). También lo usa
// ventas/automatizaciones/seguimiento/funnel-bookings.js para llenar Bookings del Success Tracker.
function estadoOpp(x, h) {
  const vistas = Object.keys((h && h.etapas) || {});
  const alguna = (l) => l.includes(x.pipelineStageId) || vistas.some((s) => l.includes(s));
  const tenida = alguna(TENIDA);
  const descartado = x.pipelineStageId === E.noAplica;
  return {
    etapa: NOMBRE_ETAPA[x.pipelineStageId] || 'otra',
    // pasoConfirmada da el MQB; confirmada (SQB) no cuenta si terminó en No Aplica (bot o basura; Angel, 20 nov 2026)
    pasoConfirmada: alguna(CONFIRMADA),
    confirmada: alguna(CONFIRMADA) && !descartado,
    asistio: tenida,
    // Llamada Tenida = presentó precio y no llegaron a nada: cuenta como oferta (Angel, 23 nov 2026). Asistió sin oferta = Pendiente
    // de Oferta; si está ahí ahora, haber pasado antes por Llamada Tenida no cuenta como oferta.
    oferta: alguna(OFERTA) || (tenida && [E.noDinero, E.perdida].includes(x.pipelineStageId)) || (alguna([E.tenida]) && x.pipelineStageId !== E.pendienteOferta),
    venta: VENTA.includes(x.pipelineStageId),
    contado: x.pipelineStageId === E.contado,
    reserva: alguna([E.reserva]),
    reagendo: alguna([E.reagendado]),
    cancelada: CANCELA.includes(x.pipelineStageId),
    descartado,
    // Re Agendado antes de la llamada no es no-show; solo si antes pasó por No Asiste
    // Cancelar una llamada ya confirmada también es no show (Angel, 26 nov 2026)
    noAsiste: (alguna(NO_SHOW) || (CANCELA.includes(x.pipelineStageId) && alguna(CONFIRMADA))) && !tenida,
    valor: Number(x.monetaryValue || 0),
  };
}

async function actualizarFunnel(SALIDA, HIST) {
  const cfg = leerJson(path.join(__dirname, 'funnel-config.json'), {});
  const historial = leerJson(HIST, {});
  const errores = [];
  const previo = leerJson(SALIDA, {});
  let meta = null, crm = null, metaDM = null;
  try { meta = await leerMeta(cfg); } catch (e) { errores.push(String(e.message || e).slice(0, 200)); }
  // Campaña de anuncios a DM (8 dic 2026): su gasto aparte, desde dm.inicio
  if (cfg.dm && cfg.dm.campana) try { metaDM = await leerMeta(cfg, cfg.dm.campana, cfg.dm.inicio); } catch (e) { errores.push('DM: ' + String(e.message || e).slice(0, 200)); }
  // Recorrido en la página (10 dic 2026). Si la puerta falla, se queda el último; no estorba a lo demás
  let eventos = null;
  try { eventos = await require('./recorrido.js').leerEventos(); } catch (e) { console.log('Recorrido del funnel:', String(e.message || e).slice(0, 120)); }
  const recorrido = eventos ? require('./recorrido.js').resumir(eventos) : previo.recorrido || null;
  try { crm = await leerCRM(cfg, historial, metaDM || previo.metaDM, eventos); } catch (e) { errores.push(String(e.message || e).slice(0, 200)); }
  // Sin puerta en esta vuelta: cada quien conserva el recorrido que ya tenía
  if (crm && !eventos) { const ant = Object.fromEntries((previo.crm || []).map((o) => [o.id, o.recorrido])); crm.forEach((o) => { o.recorrido = ant[o.id] || null; }); }
  fs.writeFileSync(HIST + '.tmp', JSON.stringify(historial));
  fs.renameSync(HIST + '.tmp', HIST);
  const salida = { revisado: new Date().toISOString(), config: cfg, meta: meta || previo.meta || null, metaDM: metaDM || previo.metaDM || null, crm: crm || previo.crm || null, recorrido, errores };
  fs.writeFileSync(SALIDA + '.tmp', JSON.stringify(salida));
  fs.renameSync(SALIDA + '.tmp', SALIDA);
  return salida;
}

module.exports = { actualizarFunnel, estadoOpp, cobradoDe, PIPELINE, E };

if (require.main === module) {
  const d = path.join(__dirname, 'datos');
  actualizarFunnel(path.join(d, 'funnel.json'), path.join(d, 'funnel-historial.json')).then((s) => {
    console.log('errores:', s.errores);
    console.log('campañas:', JSON.stringify(s.meta && s.meta.campanas));
    console.log('oportunidades del funnel:', s.crm && s.crm.length, JSON.stringify((s.crm || []).map((o) => [o.dia, o.etapa, o.calificado, o.confirmada, o.asistio])));
  });
}
