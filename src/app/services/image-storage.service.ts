import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { createClient } from '@supabase/supabase-js';

/** Sube imágenes a Supabase Storage con un permiso que entrega nuestro servidor. */
@Injectable({ providedIn: 'root' })
export class ImageStorageService {
  private readonly auth = inject(Auth);

  async subirImagen(file: File): Promise<string> {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Solo se aceptan imágenes JPG, PNG o WEBP.');
    if (file.size > 5 * 1024 * 1024) throw new Error('La imagen supera los 5 MB.');

    const token = await this.auth.currentUser?.getIdToken();
    if (!token) throw new Error('Inicia sesión para subir imágenes.');

    const respuesta = await fetch('/api/supabase/upload-url', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentType: file.type }),
    });
    const permiso = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) throw new Error(permiso.error ?? 'El servidor de subidas no responde.');

    const supabase = createClient(permiso.url, permiso.key, { auth: { persistSession: false } });
    const { error } = await supabase.storage.from(permiso.bucket)
      .uploadToSignedUrl(permiso.path, permiso.token, file, { contentType: file.type });
    if (error) throw new Error(error.message);

    return permiso.publicUrl;
  }
}
