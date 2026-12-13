// Corre en GitHub Actions cada 15 min (12 dic 2026, pedido de Angel: ver Anuncios en el celular sin la PC prendida).
// Lee Meta y Funnel Center con las mismas funciones de la página (funnel-bf.js) y guarda el resultado CIFRADO en d/.
// Las llaves vienen del secreto ASF_NUBE de GitHub (nunca se imprimen). Sin la clave de Angel nadie puede leer d/.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');

const S = JSON.parse(process.env.ASF_NUBE || '{}');
if (!S.clave || !S.lc || !S.meta || !S.meta.llaveUsuario) { console.log('Falta el secreto ASF_NUBE (clave, lc, meta)'); process.exit(1); }
const C = JSON.parse(fs.readFileSync(path.join(__dirname, 'calendarios.json'), 'utf8'));
const D = path.join(__dirname, '..', 'd');
const llave = crypto.pbkdf2Sync(S.clave.toUpperCase(), Buffer.from(C.sal, 'base64'), C.iter, 32, 'sha256');
const limpiar = (s) => [S.lc, S.meta.llaveUsuario, S.clave].reduce((t, k) => t.split(k).join('<llave>'), String(s));

const cifrar = (obj) => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', llave, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final(), c.getAuthTag()]);
  return { v: 1, iv: iv.toString('base64'), c: ct.toString('base64') };
};
const descifrar = (archivo) => {
  try {
    const o = JSON.parse(fs.readFileSync(archivo, 'utf8')), b = Buffer.from(o.c, 'base64');
    const d = crypto.createDecipheriv('aes-256-gcm', llave, Buffer.from(o.iv, 'base64'));
    d.setAuthTag(b.subarray(b.length - 16));
    return JSON.parse(Buffer.concat([d.update(b.subarray(0, b.length - 16)), d.final()]).toString('utf8'));
  } catch { return null; }
};

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'asf-'));
  const F = path.join(tmp, 'funnel.json'), H = path.join(tmp, 'historial.json');
  const previo = descifrar(path.join(D, 'funnel.json')), hist = descifrar(path.join(D, 'historial.json'));
  if (previo) fs.writeFileSync(F, JSON.stringify(previo));
  if (hist) fs.writeFileSync(H, JSON.stringify(hist));
  // De qué anuncio vino cada lead de WhatsApp: lo une el motor en la PC y subir.js lo manda cifrado (d/atribucion.json)
  global.ASF_NUBE = { meta: S.meta, lc: S.lc, loc: C.loc, funnel: C.funnel, clicsWa: descifrar(path.join(D, 'atribucion.json')) || {} };
  try {
    const r = await require('./funnel-bf.js').actualizarFunnel(F, H);
    r.nube = true;
    r.errores = (r.errores || []).map(limpiar);
    fs.mkdirSync(D, { recursive: true });
    fs.writeFileSync(path.join(D, 'funnel.json'), JSON.stringify(cifrar(r)));
    fs.writeFileSync(path.join(D, 'historial.json'), JSON.stringify(cifrar(JSON.parse(fs.readFileSync(H, 'utf8')))));
    console.log('Listo', r.revisado, (r.crm || []).length, 'oportunidades', r.errores.length ? 'errores: ' + r.errores.join(' · ') : '');
  } catch (e) { console.log('Error:', limpiar(e.message || e).slice(0, 300)); process.exit(1); }
  fs.rmSync(tmp, { recursive: true, force: true });
})();
