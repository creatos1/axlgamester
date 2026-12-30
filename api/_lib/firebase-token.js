// Valida un ID token de Firebase. Solo se usa en el servidor.
const crypto = require('crypto');

const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

// Comprobaciones que pide Firebase para validar un ID token sin el Admin SDK.
async function verificarToken(token, projectId) {
  const [cabecera64, datos64, firma64] = token.split('.');
  const leer = parte => JSON.parse(Buffer.from(parte, 'base64url').toString());
  const cabecera = leer(cabecera64);
  const datos = leer(datos64);
  const certs = await (await fetch(CERTS_URL)).json();
  if (cabecera.alg !== 'RS256' || !Object.hasOwn(certs, cabecera.kid)) throw new Error('Token desconocido');

  const firmado = crypto.verify('RSA-SHA256', Buffer.from(`${cabecera64}.${datos64}`), certs[cabecera.kid], Buffer.from(firma64, 'base64url'));
  const ahora = Math.floor(Date.now() / 1000);
  const valido = firmado
    && datos.aud === projectId
    && datos.iss === `https://securetoken.google.com/${projectId}`
    && datos.exp > ahora
    && datos.iat <= ahora + 60
    && datos.auth_time <= ahora + 60
    && typeof datos.sub === 'string' && datos.sub !== '';
  if (!valido) throw new Error('Token no válido');
  return datos.sub;
}

module.exports = verificarToken;
