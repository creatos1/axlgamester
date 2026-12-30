import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { IDIOMAS, LanguageService } from '../services/languageservice';
import { Router } from '@angular/router';
declare var particlesJS: any; // Declaración de la función particlesJS

// Idiomas según de dónde llegan las visitas: Latinoamérica y España, Brasil, EE. UU. e Irak.
const TEXTOS: Record<string, { elegir: string; entrar: string }> = {
  '': { elegir: 'Language', entrar: 'Enter' },
  es: { elegir: 'Elige tu idioma', entrar: 'Entrar' },
  en: { elegir: 'Choose your language', entrar: 'Enter' },
  pt: { elegir: 'Escolha seu idioma', entrar: 'Entrar' },
  ar: { elegir: 'اختر لغتك', entrar: 'ادخل' }
};

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.css']
})
export class InicioComponent implements OnInit, AfterViewInit {
  @ViewChild('fondo') private fondo?: ElementRef<HTMLVideoElement>;
  readonly idiomas = IDIOMAS;
  // Vacío hasta que el visitante elige.
  idioma = localStorage.getItem('selectedLanguage') ?? '';
  get textos() { return TEXTOS[this.idioma] ?? TEXTOS['']; }

  constructor(private languageService: LanguageService, private router: Router) {}

  ngOnInit():void {
    // En móvil se omiten las partículas para que cargue y se mueva con fluidez.
    const ligero = matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches;
    if (ligero || typeof particlesJS !== 'function') {
      return;
    }
    particlesJS('particles-js', {
      "particles": {
        "number": {
          "value": 80, // Aumenta el número de partículas
          "density": {
            "enable": true,
            "value_area": 900// Ajusta el área donde se distribuyen las partículas
          }
        },
        "color": {
          "value": "#FF0000" // Color rojo para simular el fuego
        },
        "shape": {
          "type": "circle",
          "stroke": {
            "width": 0,
            "color": "#000000"
          },
          "polygon": {
            "nb_sides": 5
          }
        },
        "opacity": {
          "value": 0.8,
          "random": true,
          "anim": {
            "enable": false,
            "speed": 3,
            "opacity_min": 0.1,
            "sync": false
          }
        },
        "size": {
          "value": 2,
          "random": true,
          "anim": {
            "enable": true,
            "speed": 10,
            "size_min": 1,
            "sync": false
          }
        },
        "line_linked": {
          "enable": false
        },
        "move": {
          "enable": true,
          "speed":15, // Aumenta la velocidad de movimiento
          "direction": "top-right", // Dirección de movimiento
          "random": true, // Movimiento aleatorio
          "straight": false,
          "out_mode": "out",
          "bounce": false,
          "attract": {
            "enable": false,
            "rotateX": 600,
            "rotateY": 1200
          }
        }
      },
      "interactivity": {
        "detect_on": "canvas",
        "events": {
          "onhover": {
            "enable": false,
            "mode": "grab"
          },
          "onclick": {
            "enable": false,
            "mode": "push"
          },
          "resize": true
        },
        "modes": {
          "grab": {
            "distance": 140,
            "line_linked": {
              "opacity": 1
            }
          },
          "bubble": {
            "distance": 400,
            "size": 40,
            "duration": 2,
            "opacity": 8,
            "speed": 3
          },
          "repulse": {
            "distance": 200,
            "duration": 0.4
          },
          "push": {
            "particles_nb": 4
          },
          "remove": {
            "particles_nb": 2
          }
        }
      },
      "retina_detect": true
    });
  }

  ngAfterViewInit(): void {
    this.fondo?.nativeElement.play().catch(() => undefined);
  }

  saveLanguage(event: Event) {
    this.idioma = (event.target as HTMLSelectElement).value;
    this.languageService.setLanguage(this.idioma);
  }

  entrar() {
    if (this.idioma) this.router.navigate(['/home.es']);
  }
}
