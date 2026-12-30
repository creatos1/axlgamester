import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-es',
  templateUrl: './es.component.html',
  styleUrls: ['./es.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsComponent {
  readonly featuredMods = [
    { title: 'Baby Shark', game: 'God of War II', image: 'assets/img/2.webp' },
    { title: 'Dominus', game: 'God of War I', image: 'assets/img/DOMINUS.webp' },
    { title: 'Ghost Athena', game: 'God of War II', image: 'assets/img/ath.webp' },
    { title: 'God Armor Gold', game: 'God of War II', image: 'assets/img/go.jpg' },
    { title: 'Blue Kratos', game: 'God of War I', image: 'assets/img/kratosblue.webp' },
    { title: 'Kratos Remastered', game: 'God of War I', image: 'assets/img/KRATOS REMASTERED.webp' }
  ];

  // En móvil se usa una versión mucho más pequeña del video.
  readonly video = matchMedia('(max-width: 767px)').matches ? 'assets/lite/hero-m.mp4' : 'assets/lite/hero.mp4';
  readonly conMovimiento = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly sagas = [
    { id: 'gow1', name: 'God of War', image: 'assets/img/gow1.webp', logo: 'assets/img/GOW LOGO.png' },
    { id: 'gow2', name: 'God of War II', image: 'assets/img/gow2.webp', logo: 'assets/img/GOW2LOGO.png' }
  ];
  readonly arsenal = [
    { name: 'Blades of Exile', image: 'assets/img/BLADES OF EXILE.webp' },
    { name: 'Blade of Olympus', image: 'assets/img/blade.webp' },
    { name: 'Beta Blades', image: 'assets/img/BETA BLADES.webp' },
    { name: 'Heavenly Sword', image: 'assets/img/HEAVENLY SWORD.webp' },
    { name: 'Blade of the Gods', image: 'assets/img/BLADE OF THE GODS.webp' },
    { name: "Thera's Bane", image: 'assets/img/THERA´S BANE.webp' },
    { name: 'Poseidon Spear', image: 'assets/img/POSEIDON SPEAR AND SKIN.webp' },
    { name: 'Claws', image: 'assets/img/claws.webp' }
  ];
}
