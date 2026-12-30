import { Injectable, inject } from '@angular/core';
import { Auth, User, authState } from '@angular/fire/auth';
import { from, shareReplay, switchMap } from 'rxjs';

/** El servidor decide quién es administrador; aquí solo se le pregunta. */
@Injectable({ providedIn: 'root' })
export class AdminAccessService {
  private readonly auth = inject(Auth);

  /** Cambia al iniciar o cerrar sesión; sirve para mostrar u ocultar opciones. */
  readonly admin$ = authState(this.auth).pipe(
    switchMap(user => from(this.consultar(user))),
    shareReplay({ bufferSize: 1, refCount: false })
  );

  async esAdmin(): Promise<boolean> {
    await this.auth.authStateReady(); // al recargar, la sesión tarda en restaurarse
    return this.consultar(this.auth.currentUser);
  }

  private async consultar(user: User | null): Promise<boolean> {
    if (!user) return false;
    try {
      const respuesta = await fetch('/api/admin/me', { headers: { Authorization: `Bearer ${await user.getIdToken()}` } });
      return respuesta.ok && (await respuesta.json()).admin === true;
    } catch {
      return false; // ante la duda, sin acceso
    }
  }
}
