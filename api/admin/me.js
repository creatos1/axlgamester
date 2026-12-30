// Indica si la sesión de Firebase pertenece a un administrador (ADMIN_UIDS).
const verificarToken = require('../_lib/firebase-token');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });
  res.setHeader('Cache-Control', 'no-store');

  let uid;
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    uid = await verificarToken(token, process.env.FIREBASE_PROJECT_ID || 'axlgamester');
  } catch {
    return res.status(401).json({ admin: false });
  }
  const admins = (process.env.ADMIN_UIDS || '').split(',').map(id => id.trim()).filter(Boolean);
  res.status(200).json({ admin: admins.includes(uid) });
};
