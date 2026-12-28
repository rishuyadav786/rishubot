import { Injectable, computed, effect, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light' | 'system';
export type FontSize = 'sm' | 'md' | 'lg';
export type BubbleStyle = 'filled' | 'minimal';
export type Density = 'comfortable' | 'compact';
export type AccentId = 'violet' | 'blue' | 'green' | 'orange' | 'pink' | 'red' | 'custom';

export interface AccentPreset {
  id: AccentId;
  label: string;
  hex: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: 'violet', label: 'Violet', hex: '#7c5cff' },
  { id: 'blue', label: 'Blue', hex: '#2f6fed' },
  { id: 'green', label: 'Green', hex: '#22c55e' },
  { id: 'orange', label: 'Orange', hex: '#f97316' },
  { id: 'pink', label: 'Pink', hex: '#ec4899' },
  { id: 'red', label: 'Red', hex: '#ef4444' },
];

interface PersistedSettings {
  themeMode: ThemeMode;
  accent: AccentId;
  customAccentHex: string;
  fontSize: FontSize;
  bubbleStyle: BubbleStyle;
  density: Density;
  sidebarCollapsed: boolean;
  sendOnEnter: boolean;
  showTimestamps: boolean;
  autoPlayTts: boolean;
}

const STORAGE_KEY = 'rishubot:settings';

const DEFAULTS: PersistedSettings = {
  themeMode: 'dark',
  accent: 'violet',
  customAccentHex: '#7c5cff',
  fontSize: 'md',
  bubbleStyle: 'filled',
  density: 'comfortable',
  sidebarCollapsed: false,
  sendOnEnter: true,
  showTimestamps: true,
  autoPlayTts: false,
};

function loadPersisted(): PersistedSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<PersistedSettings>) };
  } catch {
    return { ...DEFAULTS };
  }
}

@Injectable({ providedIn: 'root' })
export class SettingsStore {
  private readonly initial = loadPersisted();

  readonly themeMode = signal<ThemeMode>(this.initial.themeMode);
  readonly accent = signal<AccentId>(this.initial.accent);
  readonly customAccentHex = signal<string>(this.initial.customAccentHex);
  readonly fontSize = signal<FontSize>(this.initial.fontSize);
  readonly bubbleStyle = signal<BubbleStyle>(this.initial.bubbleStyle);
  readonly density = signal<Density>(this.initial.density);
  readonly sidebarCollapsed = signal<boolean>(this.initial.sidebarCollapsed);
  readonly sendOnEnter = signal<boolean>(this.initial.sendOnEnter);
  readonly showTimestamps = signal<boolean>(this.initial.showTimestamps);
  readonly autoPlayTts = signal<boolean>(this.initial.autoPlayTts);

  private readonly systemPrefersDark = signal(safeMatchMedia().matches);

  readonly resolvedTheme = computed<'dark' | 'light'>(() => {
    const mode = this.themeMode();
    return mode === 'system' ? (this.systemPrefersDark() ? 'dark' : 'light') : mode;
  });

  readonly accentHex = computed(() => {
    if (this.accent() === 'custom') return this.customAccentHex();
    return ACCENT_PRESETS.find((p) => p.id === this.accent())?.hex ?? DEFAULTS.customAccentHex;
  });

  constructor() {
    const media = safeMatchMedia();
    const listener = (e: Event) => this.systemPrefersDark.set((e as MediaQueryListEvent).matches);
    media.addEventListener('change', listener);

    effect(() => {
      document.documentElement.setAttribute('data-theme', this.resolvedTheme());
      document.documentElement.setAttribute('data-density', this.density());
      document.documentElement.style.setProperty('--accent-raw', this.accentHex());
      document.documentElement.style.setProperty(
        '--font-scale',
        this.fontSize() === 'sm' ? '0.9' : this.fontSize() === 'lg' ? '1.125' : '1',
      );
      document.documentElement.setAttribute('data-bubble-style', this.bubbleStyle());
    });

    effect(() => {
      const snapshot: PersistedSettings = {
        themeMode: this.themeMode(),
        accent: this.accent(),
        customAccentHex: this.customAccentHex(),
        fontSize: this.fontSize(),
        bubbleStyle: this.bubbleStyle(),
        density: this.density(),
        sidebarCollapsed: this.sidebarCollapsed(),
        sendOnEnter: this.sendOnEnter(),
        showTimestamps: this.showTimestamps(),
        autoPlayTts: this.autoPlayTts(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    });
  }

  setThemeMode(mode: ThemeMode) {
    this.themeMode.set(mode);
  }

  setAccent(id: AccentId) {
    this.accent.set(id);
  }

  setCustomAccent(hex: string) {
    this.customAccentHex.set(hex);
    this.accent.set('custom');
  }

  setFontSize(size: FontSize) {
    this.fontSize.set(size);
  }

  setBubbleStyle(style: BubbleStyle) {
    this.bubbleStyle.set(style);
  }

  setDensity(density: Density) {
    this.density.set(density);
  }

  toggleSidebar() {
    this.sidebarCollapsed.update((v) => !v);
  }

  setSidebarCollapsed(collapsed: boolean) {
    this.sidebarCollapsed.set(collapsed);
  }

  setSendOnEnter(value: boolean) {
    this.sendOnEnter.set(value);
  }

  setShowTimestamps(value: boolean) {
    this.showTimestamps.set(value);
  }

  setAutoPlayTts(value: boolean) {
    this.autoPlayTts.set(value);
  }

  resetToDefaults() {
    this.themeMode.set(DEFAULTS.themeMode);
    this.accent.set(DEFAULTS.accent);
    this.customAccentHex.set(DEFAULTS.customAccentHex);
    this.fontSize.set(DEFAULTS.fontSize);
    this.bubbleStyle.set(DEFAULTS.bubbleStyle);
    this.density.set(DEFAULTS.density);
    this.sendOnEnter.set(DEFAULTS.sendOnEnter);
    this.showTimestamps.set(DEFAULTS.showTimestamps);
    this.autoPlayTts.set(DEFAULTS.autoPlayTts);
  }
}

/** `matchMedia` is absent in some test/runtime environments (e.g. jsdom by default); fall back to a static "light" stub there. */
function safeMatchMedia(): Pick<MediaQueryList, 'matches' | 'addEventListener'> {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)');
  }
  return { matches: false, addEventListener: () => {} };
}
