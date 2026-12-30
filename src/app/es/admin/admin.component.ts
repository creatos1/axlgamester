import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { UserService } from '../../auth/user.service';
import {
  Firestore,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  CollectionReference,
} from '@angular/fire/firestore';

import { ImageStorageService } from '../../services/image-storage.service';
import { ModMaestroService } from '../../services/mod-maestro.service';
import { MigrationService } from '../../services/migration.service';
import { ModMaestro, ModDetalle } from '../../models/mod.model';

interface User {
  id?: string;
  email: string;
  role: string;
  createdAt: any;
}

import { LanguageService } from '../../services/languageservice';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss'],
})
export class AdminComponent implements OnInit {
  private readonly idiomas = inject(LanguageService);
  activeTab: 'users' | 'mods' = 'mods';
  subiendo = false;
  errorSubida = '';

  users: User[] = [];
  newUser: Partial<User> = { email: '', role: 'user' };

  // Propiedades para mods
  modsMaestro: ModMaestro[] = [];
  newModMaestro: Partial<ModMaestro> = {
    nombre: '',
    imagen: '',
    descripcion: '',
    juego: 'gow1',
    link: '',
    video: '',
    activo: true
  };

  modDetalles: ModDetalle[] = [];
  selectedModMaestroId: string | null = null;
  newModDetalle: Partial<ModDetalle> = {
    version: '',
    changelog: '',
    archivos: [],
    tamano: '',
    requisitos: '',
    activo: true
  };

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router,
    private firestore: Firestore,
    private modMaestroService: ModMaestroService,
    private migrationService: MigrationService,
    private imagenes: ImageStorageService
  ) {}

  // El acceso ya lo controla adminGuard en la ruta.
  async ngOnInit() {
    await Promise.all([this.loadUsers(), this.loadModsMaestro()]);
  }

  // Cargar todos los usuarios para el CRUD
  async loadUsers() {
    try {
      const usersCollection = collection(this.firestore, 'users') as CollectionReference<User>;
      const snapshot = await getDocs(usersCollection);
      this.users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    }
  }

  // Agregar nuevo usuario
  async addUser() {
    if (!this.newUser.email) return;

    try {
      const usersCollection = collection(this.firestore, 'users') as CollectionReference<User>;
      await addDoc(usersCollection, {
        email: this.newUser.email,
        role: this.newUser.role || 'user',
        createdAt: new Date(),
      });
      this.newUser = { email: '', role: 'user' };
      this.loadUsers();
    } catch (error) {
      console.error('Error agregando usuario:', error);
    }
  }

  // Actualizar usuario (email o rol)
  async updateUser(user: User) {
    if (!user.id) return;

    try {
      const userDoc = doc(this.firestore, `users/${user.id}`);
      await updateDoc(userDoc, {
        email: user.email,
        role: user.role,
      });
      this.loadUsers();
    } catch (error) {
      console.error('Error actualizando usuario:', error);
    }
  }

  // Eliminar usuario
  async deleteUser(userId: string | undefined) {
    if (!userId || !confirm(this.idiomas.t('¿Eliminar este usuario?'))) return;

    try {
      const userDoc = doc(this.firestore, `users/${userId}`);
      await deleteDoc(userDoc);
      this.loadUsers();
    } catch (error) {
      console.error('Error eliminando usuario:', error);
    }
  }

  // Métodos para gestión de mods maestro
  async loadModsMaestro() {
    try {
      this.modsMaestro = await this.modMaestroService.obtenerModsMaestro();
    } catch (error) {
      console.error('Error cargando mods maestro:', error);
    }
  }

  async addModMaestro() {
    if (!this.newModMaestro.nombre || !this.newModMaestro.imagen) return;

    try {
      const modData = {
        ...this.newModMaestro,
        fechaCreacion: new Date(),
        activo: true
      } as Omit<ModMaestro, 'id'>;

      await this.modMaestroService.crearModMaestro(modData);
      this.newModMaestro = {
        nombre: '',
        imagen: '',
        descripcion: '',
        juego: 'gow1',
        link: '',
        video: '',
        activo: true
      };
      this.loadModsMaestro();
    } catch (error) {
      console.error('Error agregando mod maestro:', error);
    }
  }

  /** Firestore devuelve Timestamp y la plantilla necesita una fecha normal. */
  fecha(valor: any): Date | null {
    return valor?.toDate?.() ?? valor ?? null;
  }

  /** Copia del mod abierto en el editor: cancelar no altera nada. */
  editando: ModMaestro | null = null;

  editarMod(mod: ModMaestro) {
    this.avisoSubida = this.errorSubida = '';
    this.editando = { ...mod };
    this.modDetalles = [];
    this.loadModDetalles(mod.id!);
  }

  async guardarMod() {
    const mod = this.editando;
    if (!mod?.id) return;
    this.avisoSubida = this.errorSubida = '';
    try {
      await this.modMaestroService.actualizarModMaestro(mod.id, {
        nombre: mod.nombre,
        imagen: mod.imagen,
        descripcion: mod.descripcion ?? '',
        juego: mod.juego,
        link: mod.link ?? '',
        video: mod.video ?? ''
      });
      this.editando = null;
      this.avisoSubida = 'Cambios guardados.';
      await this.loadModsMaestro();
    } catch (error) {
      console.error('Error actualizando mod maestro:', error);
      this.errorSubida = error instanceof Error ? error.message : 'No se pudieron guardar los cambios.';
    }
  }

  async deleteModMaestro(modId: string | undefined) {
    if (!modId || !confirm(this.idiomas.t('¿Eliminar este mod y sus versiones?'))) return;

    try {
      await this.modMaestroService.eliminarModMaestro(modId);
      this.loadModsMaestro();
      if (this.selectedModMaestroId === modId) {
        this.selectedModMaestroId = null;
        this.modDetalles = [];
      }
    } catch (error) {
      console.error('Error eliminando mod maestro:', error);
    }
  }

  // Métodos para gestión de detalles
  async loadModDetalles(modMaestroId: string) {
    this.selectedModMaestroId = modMaestroId;
    try {
      this.modDetalles = await this.modMaestroService.obtenerDetallesPorMaestro(modMaestroId);
    } catch (error) {
      console.error('Error cargando detalles del mod:', error);
    }
  }

  async addModDetalle() {
    if (!this.selectedModMaestroId || !this.newModDetalle.version) return;

    try {
      const detalleData = {
        ...this.newModDetalle,
        modMaestroId: this.selectedModMaestroId,
        fechaLanzamiento: new Date(),
        activo: true
      } as Omit<ModDetalle, 'id'>;

      await this.modMaestroService.crearModDetalle(detalleData);
      this.newModDetalle = {
        version: '',
        changelog: '',
        archivos: [],
        tamano: '',
        requisitos: '',
        activo: true
      };
      this.loadModDetalles(this.selectedModMaestroId);
    } catch (error) {
      console.error('Error agregando detalle del mod:', error);
      this.errorSubida = error instanceof Error ? error.message : 'No se pudieron guardar los cambios.';
    }
  }

  async updateModDetalle(detalle: ModDetalle) {
    if (!detalle.id) return;

    try {
      await this.modMaestroService.actualizarModDetalle(detalle.id, detalle);
      if (this.selectedModMaestroId) {
        this.loadModDetalles(this.selectedModMaestroId);
      }
    } catch (error) {
      console.error('Error actualizando detalle del mod:', error);
      this.errorSubida = error instanceof Error ? error.message : 'No se pudieron guardar los cambios.';
    }
  }

  async deleteModDetalle(detalleId: string | undefined) {
    if (!detalleId || !confirm(this.idiomas.t('¿Eliminar esta versión?'))) return;

    try {
      await this.modMaestroService.eliminarModDetalle(detalleId);
      if (this.selectedModMaestroId) {
        this.loadModDetalles(this.selectedModMaestroId);
      }
    } catch (error) {
      console.error('Error eliminando detalle del mod:', error);
      this.errorSubida = error instanceof Error ? error.message : 'No se pudieron guardar los cambios.';
    }
  }

  // Sube la imagen elegida y pone su URL en el mod (nuevo o existente).
  avisoSubida = '';

  /** Foto elegida, a la espera de que se ajuste el recorte. */
  porRecortar: { archivo: File; mod: Partial<ModMaestro> } | null = null;

  elegirImagen(event: Event, mod: Partial<ModMaestro>) {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = ''; // permite volver a elegir la misma foto
    if (archivo) this.porRecortar = { archivo, mod };
  }

  async subirImagen(archivo: File, mod: Partial<ModMaestro>) {
    this.porRecortar = null;

    this.subiendo = true;
    this.errorSubida = '';
    this.avisoSubida = '';
    try {
      mod.imagen = await this.imagenes.subirImagen(archivo);
      this.avisoSubida = mod.id ? 'Imagen subida. Pulsa «Guardar cambios».' : 'Imagen subida. Pulsa «Agregar Mod» para guardarla.';
    } catch (error) {
      this.errorSubida = error instanceof Error ? error.message : 'No se pudo subir la imagen.';
    } finally {
      this.subiendo = false;
    }
  }

  // Imagen rota (p. ej. las antiguas de Firebase Storage): se muestra un retrato.
  sinImagen(event: Event) {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith("ico.webp")) img.src = "assets/img/ico.webp";
  }

  // Método para manejar archivos como string separado por comas
  updateArchivos(event: any, detalle?: ModDetalle) {
    const archivosStr = event.target.value;
    const archivosArray = archivosStr.split(',').map((archivo: string) => archivo.trim()).filter((archivo: string) => archivo);

    if (detalle) {
      detalle.archivos = archivosArray;
    } else {
      this.newModDetalle.archivos = archivosArray;
    }
  }

  async verificarCards() {
    try {
      await this.migrationService.verificarDatosCards();
      alert(this.idiomas.t('Verificación completada. Revisa la consola para ver los datos.'));
    } catch (error) {
      console.error('Error en la verificación:', error);
      alert(this.idiomas.t('Error durante la verificación'));
    }
  }

  async migrarCards() {
    if (confirm(this.idiomas.t('¿Estás seguro de que quieres migrar los datos de cards a mods maestro? Esta acción no se puede deshacer.'))) {
      try {
        await this.migrationService.migrarCardsAModsMaestro();
        alert(this.idiomas.t('Migración completada exitosamente'));
        this.loadModsMaestro();
      } catch (error) {
        console.error('Error en la migración:', error);
        alert(this.idiomas.t('Error durante la migración'));
      }
    }
  }

  logout() {
    this.authService.logout()
      .then(() => {
        this.userService.clearUser();
        this.router.navigate(['/home.es']);
      })
      .catch(error => {
        console.error('Error al cerrar sesión:', error);
      });
  }
}