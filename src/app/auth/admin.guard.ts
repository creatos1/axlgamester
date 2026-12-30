import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAccessService } from './admin-access.service';

/** Quien no sea administrador vuelve al inicio. */
export const adminGuard: CanActivateFn = async () => {
  const acceso = inject(AdminAccessService);
  const router = inject(Router);
  return (await acceso.esAdmin()) || router.parseUrl('/home.es');
};
