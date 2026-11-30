import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { ORDER, R, pt, ring } from '../dartboard';
import { neighbours } from '../game-logic';
import { ZoneStat } from '../player-stats';

/** |r| from which a zone counts as power or weak zone. */
const LABEL_FROM = 0.25;

interface Rated {
  zone: ZoneStat;
  /** Darts per hit, Infinity without a hit. */
  value: number;
  /**
   * -1..1. Hot side (negative): share of the way from the average down to 1 dart per hit, the best possible,
   * so a zone hit with every dart is always full red. Cold side (positive): log2 of value against the
   * average, so twice the average darts per hit (or no hit at all) is full blue.
   */
  r: number;
}

function rate(value: number, avg: number | null): number {
  if (avg === null) return 1;
  if (value <= avg) return avg > 1 ? -(avg - value) / (avg - 1) : -1;
  return Math.min(1, Math.log2(value / avg));
}

interface Wedge {
  n: number;
  path: string;
  fill: string;
  rated: boolean;
}

const zoneName = (n: number): string => (n === 25 ? 'Bull' : [neighbours(n)[0], n, neighbours(n)[1]].join('·'));

/**
 * Heat zones on the board. Each number is coloured by its zone (the number and its two neighbours):
 * red where the player needs fewer darts per hit than on average, blue where more.
 */
@Component({
  selector: 'app-zone-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="-205 -205 410 410" role="img" aria-label="Heat zones: darts needed per hit around each number" (mouseleave)="selected.set(null)">
      <circle r="204" class="rim" />
      @for (w of wedges(); track w.n) {
        <path [attr.d]="w.path" [style.fill]="w.fill" [class.off]="!w.rated" (click)="selected.set(w.n)" (mouseenter)="selected.set(w.n)">
          <title>{{ text(w.n) }}</title>
        </path>
      }
      @if (outline(); as o) {
        <path class="outline" [attr.d]="o" />
      }
      @for (l of labels(); track l.n) {
        <text [attr.x]="l.x" [attr.y]="l.y" [class.dim]="!l.zone" text-anchor="middle" dominant-baseline="central">{{ l.n }}</text>
      }
    </svg>
    <div class="legend">
      <span>Power zone</span>
      <span class="ramp" aria-hidden="true"></span>
      <span>Weak zone</span>
    </div>
    <p class="detail">
      @if (selected(); as n) {
        {{ text(n) }}
      } @else if (average(); as a) {
        @if (hottest(); as h) {
          <span class="hot">● {{ zoneName(h.zone.n) }}</span> {{ per(h.value) }}
        }
        @if (coldest(); as c) {
          · <span class="cold">● {{ zoneName(c.zone.n) }}</span> {{ per(c.value) }}
        }
        <span class="muted">· Ø {{ a.toFixed(1) }} darts per hit</span>
      } @else {
        <span class="muted">{{ zones().length ? 'No hit in these zones yet.' : 'No darts for heat zones yet.' }}</span>
      }
    </p>
  `,
  styles: `
    :host { display: block; }
    svg { width: 100%; max-width: 420px; display: block; margin: 0 auto; -webkit-tap-highlight-color: transparent; }
    .rim { fill: var(--heat-zero); }
    path { stroke: var(--surface); stroke-width: 1.2; cursor: pointer; }
    path.off { opacity: .45; }
    /* Same focus style as the heatmap: a shade of the accent with a glow. */
    path.outline { fill: none; stroke: color-mix(in oklab, var(--accent) 55%, var(--text-strong)); stroke-width: 3; stroke-linejoin: round; pointer-events: none; filter: drop-shadow(0 0 4px var(--accent)); }
    text { fill: var(--muted); font: 700 17px system-ui, sans-serif; pointer-events: none; }
    text.dim { opacity: .4; }
    .legend { display: flex; align-items: center; gap: .5rem; justify-content: center; color: var(--muted); font-size: .8rem; margin-top: .5rem; }
    .ramp { width: 9rem; height: .6rem; border-radius: 4px; background: linear-gradient(to right, var(--hot), var(--heat-zero), var(--cold)); }
    .detail { text-align: center; margin: .4rem 0 0; font-variant-numeric: tabular-nums; min-height: 1.4em; }
    .hot { color: var(--hot); font-weight: 700; }
    .cold { color: var(--cold); font-weight: 700; }
    .muted { color: var(--muted); }
  `,
})
export class ZoneMap {
  readonly zones = input.required<ZoneStat[]>();

  protected readonly selected = signal<number | null>(null);
  protected readonly zoneName = zoneName;

  /** Darts per hit over all zones: the reference for hot and cold. Null while there is no hit. */
  protected readonly average = computed(() => {
    const hits = this.zones().reduce((s, z) => s + z.hits, 0);
    return hits ? this.zones().reduce((s, z) => s + z.attempts, 0) / hits : null;
  });

  /** Every zone with a dart is coloured, even after one dart: a hit with the first dart is the best there is. */
  private readonly rated = computed(() => {
    const avg = this.average();
    const out = new Map<number, Rated>();
    for (const zone of this.zones()) {
      const value = zone.hits ? zone.attempts / zone.hits : Infinity;
      out.set(zone.n, { zone, value, r: rate(value, avg) });
    }
    return out;
  });

  // Ties go to the zone with more darts behind it.
  protected readonly hottest = computed(() => this.extreme((a, b) => a.r < b.r || (a.r === b.r && a.zone.attempts > b.zone.attempts), (x) => x.r <= -LABEL_FROM));
  protected readonly coldest = computed(() => this.extreme((a, b) => a.r > b.r || (a.r === b.r && a.zone.attempts > b.zone.attempts), (x) => x.r >= LABEL_FROM));

  protected readonly labels = computed(() => {
    const has = new Set(this.zones().map((z) => z.n));
    return ORDER.map((n, i) => {
      const [x, y] = pt(187, i * 18).split(' ').map(Number);
      return { n, x, y, zone: has.has(n) };
    });
  });

  protected readonly wedges = computed<Wedge[]>(() => {
    const rated = this.rated();
    const out: Wedge[] = ORDER.map((n, i) => ({ n, path: ring(R.outerBull, R.doubleOut, i * 18 - 9, i * 18 + 9), fill: this.fill(rated.get(n)), rated: rated.has(n) }));
    if (this.zones().some((z) => z.n === 25)) out.push({ n: 25, path: circle(R.outerBull), fill: this.fill(rated.get(25)), rated: rated.has(25) });
    return out;
  });

  /** Outline of the three numbers of the selected zone. */
  protected readonly outline = computed(() => {
    const n = this.selected();
    if (n === null) return null;
    if (n === 25) return circle(R.outerBull);
    const i = ORDER.indexOf(n);
    return ring(R.outerBull, R.doubleOut, (i - 1) * 18 - 9, (i + 1) * 18 + 9);
  });

  protected text(n: number): string {
    const z = this.zones().find((x) => x.n === n);
    if (!z) return `${zoneName(n)}: not a zone in this mode`;
    const r = this.rated().get(n)!;
    const tag = r.r <= -LABEL_FROM ? ' · Power zone' : r.r >= LABEL_FROM ? ' · Weak zone' : '';
    return `${zoneName(n)}: ${this.per(r.value)} (${z.hits} of ${z.attempts})${tag}`;
  }

  protected per(value: number): string {
    return Number.isFinite(value) ? `${value.toFixed(1)} darts per hit` : 'no hit yet';
  }

  private fill(r: Rated | undefined): string {
    if (!r) return 'var(--heat-zero)';
    const token = r.r < 0 ? '--hot' : '--cold';
    return `color-mix(in oklab, var(${token}) ${Math.round(Math.abs(r.r) * 100)}%, var(--heat-zero))`;
  }

  private extreme(better: (a: Rated, b: Rated) => boolean, qualifies: (x: Rated) => boolean): Rated | null {
    let best: Rated | null = null;
    for (const x of this.rated().values()) if (qualifies(x) && (!best || better(x, best))) best = x;
    return best;
  }
}

function circle(r: number): string {
  return `M0 ${-r} A${r} ${r} 0 1 1 0 ${r} A${r} ${r} 0 1 1 0 ${-r} Z`;
}
