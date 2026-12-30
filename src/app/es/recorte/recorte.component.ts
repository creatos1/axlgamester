import { Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, ViewChild, NgZone, inject } from '@angular/core';

const PROPORCION = 16 / 9; // la misma de las tarjetas de Mods

/** Deja elegir qué parte de la foto se sube: lo de dentro del marco es la miniatura. */
@Component({
  selector: 'app-recorte',
  templateUrl: './recorte.component.html',
  styleUrls: ['./recorte.component.scss']
})
export class RecorteComponent implements OnInit, OnDestroy {
  @Input({ required: true }) archivo!: File;
  @Output() recortada = new EventEmitter<File>();
  @Output() cancelar = new EventEmitter<void>();
  @ViewChild('marco') private marco!: ElementRef<HTMLDivElement>;
  @ViewChild('foto') private foto!: ElementRef<HTMLImageElement>;

  private readonly zonaAngular = inject(NgZone);
  url = '';
  zoom = 1;
  lista = false;
  error = false;
  // Tamaño real de la foto y centro del recorte, en sus propios píxeles.
  private ancho = 0;
  private alto = 0;
  private cx = 0;
  private cy = 0;
  private arrastre: { x: number; y: number } | null = null;

  ngOnInit(): void { this.url = URL.createObjectURL(this.archivo); }
  ngOnDestroy(): void { URL.revokeObjectURL(this.url); }

  /** Zona de la foto que queda dentro del marco. Con zoom 1 lo llena sin franjas negras. */
  private get zona() {
    const w = Math.min(this.ancho, this.alto * PROPORCION) / this.zoom;
    return { w, h: w / PROPORCION };
  }

  get estilo() {
    const { w, h } = this.zona;
    return {
      width: `${(this.ancho / w) * 100}%`,
      left: `${-((this.cx - w / 2) / w) * 100}%`,
      top: `${-((this.cy - h / 2) / h) * 100}%`
    };
  }

  cargada(): void {
    this.ancho = this.foto.nativeElement.naturalWidth;
    this.alto = this.foto.nativeElement.naturalHeight;
    this.cx = this.ancho / 2;
    this.cy = this.alto / 2;
    this.lista = true;
  }

  cambiarZoom(valor: number): void {
    this.zoom = Math.min(4, Math.max(1, valor));
    this.limitar();
  }

  rueda(evento: WheelEvent): void {
    evento.preventDefault();
    this.cambiarZoom(this.zoom - Math.sign(evento.deltaY) * 0.1);
  }

  empezar(evento: PointerEvent): void {
    (evento.currentTarget as HTMLElement).setPointerCapture(evento.pointerId);
    this.arrastre = { x: evento.clientX, y: evento.clientY };
  }

  arrastrar(evento: PointerEvent): void {
    if (!this.arrastre) return;
    this.mover(evento.clientX - this.arrastre.x, evento.clientY - this.arrastre.y);
    this.arrastre = { x: evento.clientX, y: evento.clientY };
  }

  soltar(): void { this.arrastre = null; }

  teclas(evento: KeyboardEvent): void {
    const paso: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    if (!paso[evento.key]) return;
    evento.preventDefault();
    this.mover(...paso[evento.key]);
  }

  /** dx y dy son píxeles de pantalla. */
  private mover(dx: number, dy: number): void {
    const escala = this.zona.w / this.marco.nativeElement.clientWidth;
    this.cx -= dx * escala;
    this.cy -= dy * escala;
    this.limitar();
  }

  // El marco nunca se sale de la foto.
  private limitar(): void {
    const { w, h } = this.zona;
    this.cx = Math.min(this.ancho - w / 2, Math.max(w / 2, this.cx));
    this.cy = Math.min(this.alto - h / 2, Math.max(h / 2, this.cy));
  }

  aceptar(): void {
    const { w, h } = this.zona;
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.min(1280, Math.round(w));
    lienzo.height = Math.round(lienzo.width / PROPORCION);
    const ctx = lienzo.getContext('2d')!;
    ctx.fillStyle = '#000'; // fondo para fotos con transparencia
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(this.foto.nativeElement, this.cx - w / 2, this.cy - h / 2, w, h, 0, 0, lienzo.width, lienzo.height);
    lienzo.toBlob(blob => {
      // toBlob responde fuera de Angular: hay que volver a entrar para que redibuje la pantalla.
      if (blob) this.zonaAngular.run(() => this.recortada.emit(new File([blob], 'miniatura.jpg', { type: 'image/jpeg' })));
    }, 'image/jpeg', 0.86);
  }

  @HostListener('document:keydown.escape')
  cerrar(): void { this.cancelar.emit(); }
}
