// Entrega un permiso de subida de un solo archivo a Supabase Storage.
// Solo responde a administradores; la clave secreta nunca sale del servidor.
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');
const verificarToken = require('../_lib/firebase-token');

const BUCKET = 'mods';
const TIPOS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

  const { SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY, ADMIN_UIDS } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY || !SUPABASE_PUBLISHABLE_KEY || !ADMIN_UIDS) {
    return res.status(500).json({ error: 'El servidor no está configurado (revisa .env).' });
  }

  let uid;
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    uid = await verificarToken(token, process.env.FIREBASE_PROJECT_ID || 'axlgamester');
  } catch {
    return res.status(401).json({ error: 'Inicia sesión de nuevo.' });
  }
  if (!ADMIN_UIDS.split(',').map(id => id.trim()).includes(uid)) {
    return res.status(403).json({ error: 'Tu cuenta no puede subir imágenes.' });
  }

  const tipo = req.body?.contentType;
  if (!Object.hasOwn(TIPOS, tipo)) return res.status(400).json({ error: 'Solo se aceptan imágenes JPG, PNG o WEBP.' });

  const storage = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } }).storage;
  // Crea el bucket la primera vez; si ya existe, el error se ignora.
  await storage.createBucket(BUCKET, { public: true, fileSizeLimit: 5 * 1024 * 1024, allowedMimeTypes: Object.keys(TIPOS) });

  // El nombre lo decide el servidor: así no se puede sobrescribir otra imagen.
  const path = `${crypto.randomUUID()}.${TIPOS[tipo]}`;
  const { data, error } = await storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) {
    console.error('Supabase:', error.message);
    return res.status(502).json({ error: 'Supabase no autorizó la subida. Revisa la URL y las claves.' });
  }

  res.status(200).json({
    url: SUPABASE_URL,
    key: SUPABASE_PUBLISHABLE_KEY,
    bucket: BUCKET,
    path,
    token: data.token,
    publicUrl: storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
  });
};
