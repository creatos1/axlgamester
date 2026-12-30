import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { UserService } from '../../auth/user.service';
import { AdminAccessService } from '../../auth/admin-access.service';

@Component({
  selector: 'app-nav',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  readonly userService = inject(UserService);
  readonly admin$ = inject(AdminAccessService).admin$;
  isVertical = false;
  email = '';
  password = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.email = this.userService.getUserEmail() ?? '';
  }

  login(): void {
    this.authService.login(this.email, this.password)
      .then(() => {
        this.userService.setUserEmail(this.email);
        this.router.navigate(['/home.es']);
      })
      .catch(error => console.error('Error al iniciar sesión:', error));
  }

  toggleVertical(): void { this.isVertical = !this.isVertical; }
  closeMenu(): void { this.isVertical = false; }

  logout(): void {
    this.authService.logout().then(() => {
      this.userService.clearUser();
      this.email = '';
      this.router.navigate(['/home.es']);
    });
  }
}
