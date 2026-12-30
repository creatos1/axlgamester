import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';
import { UserService } from '../../auth/user.service';
import { AdminAccessService } from '../../auth/admin-access.service';

@Component({
  selector: 'app-iniciar-sesion',
  templateUrl: './essesion.component.html',
  styleUrls: ['../auth-form.scss'],
})
export class EssesionComponent {
  private authService = inject(AuthService);
  private _formBuilder = inject(FormBuilder);
  private router = inject(Router);
  private userService = inject(UserService);
  private adminAccess = inject(AdminAccessService);
  successMessage: string | null = null;
  errorMessage: string | null = null;
  isLoading: boolean = false;

  // Inicializa el formulario de inicio de sesión
  form: FormGroup = this._formBuilder.group({
    email: new FormControl<string | null>(null, [Validators.required, Validators.email]),
    password: new FormControl<string | null>(null, [Validators.required, Validators.minLength(8)]),
  });

  submit() {
    const email = this.form.get('email')?.value as string | null;  
    const password = this.form.get('password')?.value as string | null;

    if (email && password) {
      this.isLoading = true;
      this.errorMessage = null;
      
      this.authService.login(email, password)
        .then(() => {
          this.successMessage = 'Iniciando Sesión...';
          this.userService.setUserEmail(email); // Guarda el email del usuario

          // Los administradores van directo al panel.
          this.adminAccess.esAdmin().then(admin => {
            this.isLoading = false;
            this.successMessage = null;
            this.router.navigate([admin ? '/admin.es' : '/home.es']);
          });
        })
        .catch(error => {
          console.error('Error al iniciar sesión:', error);
          this.isLoading = false;
          this.errorMessage = this.handleAuthError(error); // Manejo de errores
        });
    }
  }

  private handleAuthError(error: any): string {
    if (error.code === 'auth/wrong-password') {
      return 'La contraseña es incorrecta.';
    } else if (error.code === 'auth/user-not-found') {
      return 'No se encontró un usuario con este correo.';
    } else if (error.message && error.message.includes('verifica tu email')) {
      return error.message;
    } else {
      return 'Error al iniciar sesión. Intenta nuevamente.';
    }
  }

  goToPasswordReset() {
    this.router.navigate(['/password-reset.es']);
  }
}
