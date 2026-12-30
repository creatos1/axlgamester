import { AfterViewInit, Component, ElementRef, HostListener, OnInit, ViewChild, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { IDIOMAS, LanguageService } from './services/languageservice';
import { SslService } from './services/ssl.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, AfterViewInit {
  @ViewChild('musica') private musica!: ElementRef<HTMLAudioElement>;
  @ViewChild('botonAudio') private botonAudio!: ElementRef<HTMLButtonElement>;
  private readonly router = inject(Router);
  readonly idiomas = IDIOMAS;
  readonly idioma = inject(LanguageService);
  enPortada = true;
  menuIdioma = false;
  sonando = false;
  // Se recuerda si el visitante silenció la música.
  private silenciado = localStorage.getItem('musica') === 'off';
  title = 'axlgamester';

  constructor(private sslService: SslService) {}

  ngOnInit(): void {
    // Configurar SSL y políticas de seguridad
    this.sslService.configureSslPolicies();

    // Forzar HTTPS en producción
    if (this.isProduction()) {
      this.sslService.enforceHttps();
    }
  }

  ngAfterViewInit(): void {
    this.musica.nativeElement.volume = 0.35;
    this.router.events.pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.elegirPista());
    if (this.router.navigated) this.elegirPista();
  }

  alternarAudio(): void {
    this.silenciado = this.sonando;
    localStorage.setItem('musica', this.silenciado ? 'off' : 'on');
    if (this.silenciado) this.musica.nativeElement.pause();
    else this.reproducir();
  }

  // Los navegadores no dejan sonar nada hasta que el visitante toca la página.
  @HostListener('document:pointerdown', ['$event'])
  @HostListener('document:keydown', ['$event'])
  primerGesto(event: Event): void {
    if (this.botonAudio.nativeElement.contains(event.target as Node)) return;
    if (!this.sonando) this.reproducir();
  }

  // La portada tiene su propia música de menú; el resto del sitio comparte la otra.
  private elegirPista(): void {
    const portada = this.router.url.startsWith('/language');
    // Se aplaza para no cambiar la vista mientras Angular la está dibujando.
    queueMicrotask(() => { this.enPortada = portada; this.menuIdioma = false; });
    const pista = portada ? 'assets/lite/soundmenu.mp3' : 'assets/lite/sound.mp3';
    const audio = this.musica.nativeElement;
    if (audio.getAttribute('src') !== pista) {
      audio.src = pista;
      this.reproducir();
    }
  }

  private reproducir(): void {
    if (this.silenciado || !this.musica.nativeElement.getAttribute('src')) return;
    // Sin un gesto previo el navegador la bloquearía; así tampoco se descarga antes de tiempo.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    this.musica.nativeElement.play().catch(() => undefined);
  }

  elegirIdioma(id: string): void {
    this.idioma.setLanguage(id);
    this.menuIdioma = false;
  }

  @HostListener('document:keydown.escape')
  cerrarMenuIdioma(): void {
    this.menuIdioma = false;
  }

  private isProduction(): boolean {
    const hostname = window.location.hostname;
    return !hostname.includes('localhost') &&
           !hostname.includes('127.0.0.1') &&
           !hostname.includes('replit.dev') &&
           (hostname.includes('replit.app') ||
            hostname.includes('vercel.app') || 
            hostname.includes('axlgamester.com'));
  }
}