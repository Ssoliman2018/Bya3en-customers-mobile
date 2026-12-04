import { colors } from '@/theme';

export type BannerTheme = {
  background: string;
  ctaBg: string;
  ctaText: string;
  /** b2/b3 push the CTA to the bottom; b1 keeps it 8pt under the price. */
  ctaPinned: boolean;
};

/** `.bn.b1/.b2/.b3` from css/mobile.css, picked by the banner's bg_color in admin. */
const presets: Record<string, BannerTheme> = {
  '#2A0A7A': {
    background:
      'radial-gradient(220px 200px at 18% 60%, rgba(0,212,255,0.35), rgba(0,212,255,0) 70%), radial-gradient(200px 160px at 90% 0%, rgba(230,43,217,0.45), rgba(230,43,217,0) 70%), linear-gradient(135deg, #2A0A7A 0%, #0B0F2E 100%)',
    ctaBg: '#FFFFFF',
    ctaText: colors.ink,
    ctaPinned: false,
  },
  '#FF8A00': {
    background:
      'radial-gradient(200px 180px at 15% 70%, rgba(255,255,255,0.35), rgba(255,255,255,0) 70%), linear-gradient(120deg, #FF8A00 0%, #FF5E3A 55%, #E62BD9 100%)',
    ctaBg: colors.navy,
    ctaText: '#FFFFFF',
    ctaPinned: true,
  },
  '#0E3A5C': {
    background:
      'radial-gradient(220px 180px at 20% 60%, rgba(0,212,255,0.45), rgba(0,212,255,0) 70%), linear-gradient(135deg, #0E3A5C 0%, #0B0F2E 100%)',
    ctaBg: '#FFFFFF',
    ctaText: colors.ink,
    ctaPinned: true,
  },
};

export function bannerTheme(bgColor: string | null): BannerTheme {
  const key = (bgColor ?? '').toUpperCase();
  const preset = presets[key];
  if (preset) return preset;

  const base = /^#[0-9A-F]{6}$/.test(key) ? key : '#2A0A7A';
  return {
    background: `radial-gradient(220px 180px at 20% 60%, rgba(255,255,255,0.22), rgba(255,255,255,0) 70%), linear-gradient(135deg, ${base} 0%, #0B0F2E 100%)`,
    ctaBg: '#FFFFFF',
    ctaText: colors.ink,
    ctaPinned: true,
  };
}
