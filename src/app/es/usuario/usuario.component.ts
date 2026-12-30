import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { UserService } from '../../auth/user.service';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';
import { AdminAccessService } from '../../auth/admin-access.service';
import { Subscription } from 'rxjs';

import { LanguageService } from '../../services/languageservice';

@Component({
  selector: 'app-usuario',
  templateUrl: './usuario.component.html',
  styleUrls: ['./usuario.component.scss']
})
export class UsuarioComponent implements OnInit, OnDestroy {
  private readonly idiomas = inject(LanguageService);
  isVertical: boolean = false;
  readonly admin$ = inject(AdminAccessService).admin$;
  public email: string | null = '';

  private userSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userSubscription = this.authService.currentUser$.subscribe(user => this.email = user?.email ?? null);
  }

  ngOnDestroy() {
    this.userSubscription?.unsubscribe();
  }

  toggleVertical() {
    this.isVertical = !this.isVertical;
  }

  logout() {
    this.authService.logout().then(() => {
      this.userService.clearUser();
      this.router.navigate(['/home.es']);
    }).catch(error => {
      console.error('Error al cerrar sesión:', error);
    });
  }

  goToAdmin() {
    this.router.navigate(['/admin.es']);
  }

  async deleteOwnAccount() {
    try {
      const currentUser = this.authService.getCurrentUser();
      if (!currentUser) {
        alert(this.idiomas.t('No hay usuario autenticado'));
        return;
      }

      const confirmDelete = confirm(this.idiomas.t('¿Estás seguro de eliminar tu cuenta? Esta acción no se puede deshacer.'));
      if (!confirmDelete) return;

      // Solo eliminar usuario en Auth
      await currentUser.delete();

      // Logout y redirigir
      await this.authService.logout();
      this.userService.clearUser();
      alert(this.idiomas.t('Cuenta eliminada correctamente.'));
      this.router.navigate(['/home.es']);
    } catch (error: any) {
      console.error('Error eliminando cuenta:', error);
      if (error.code === 'auth/requires-recent-login') {
        alert(this.idiomas.t('Por seguridad, vuelve a iniciar sesión e intenta de nuevo.'));
        this.router.navigate(['/login']); // Ajusta esta ruta según tu flujo de re-login
      } else {
        alert(this.idiomas.t('Error al eliminar la cuenta:') + ' ' + error.message);
      }
    }
  }
}
