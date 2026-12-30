import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from '../services/languageservice';

/** {{ 'Texto en español' | t }} lo muestra en el idioma elegido. */
@Pipe({ name: 't', standalone: true, pure: false })
export class TPipe implements PipeTransform {
  private readonly idiomas = inject(LanguageService);
  transform(texto: string | null | undefined): string {
    return this.idiomas.t(texto ?? '');
  }
}
