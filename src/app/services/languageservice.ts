import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TEXTOS } from '../i18n/textos';

export const IDIOMAS = [
  { id: 'es', nombre: 'Español' },
  { id: 'pt', nombre: 'Português' },
  { id: 'en', nombre: 'English' },
  { id: 'ar', nombre: 'العربية' }
] as const;

const COLUMNA: Record<string, number> = { pt: 0, en: 1, ar: 2 };

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  /** Al ser una señal, las pantallas se actualizan solas al cambiar de idioma. */
  readonly idioma = signal(localStorage.getItem('selectedLanguage') || 'es');

  constructor() {
    this.aplicarAlDocumento(this.idioma());
  }

  setLanguage(idioma: string): void {
    localStorage.setItem('selectedLanguage', idioma);
    this.idioma.set(idioma);
    this.aplicarAlDocumento(idioma);
  }

  t(texto: string): string {
    return TEXTOS[texto]?.[COLUMNA[this.idioma()]] ?? texto;
  }

  private aplicarAlDocumento(idioma: string): void {
    const html = this.document.documentElement;
    html.lang = idioma;
    html.dir = idioma === 'ar' ? 'rtl' : 'ltr';
  }
}
