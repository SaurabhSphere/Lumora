export type ThemeName = 'classic' | 'oled' | 'retro' | 'minimal' | 'cyberpunk' | 'appletv';

export interface Theme {
  name: ThemeName;
  displayName: string;
  className: string;
}

export const THEMES: Record<ThemeName, Theme> = {
  classic: {
    name: 'classic',
    displayName: 'Fliqlo Classic',
    className: 'theme-classic',
  },
  oled: {
    name: 'oled',
    displayName: 'OLED Dark',
    className: 'theme-oled',
  },
  retro: {
    name: 'retro',
    displayName: 'Retro Beige',
    className: 'theme-retro',
  },
  minimal: {
    name: 'minimal',
    displayName: 'Minimal White',
    className: 'theme-minimal',
  },
  cyberpunk: {
    name: 'cyberpunk',
    displayName: 'Cyberpunk Neon',
    className: 'theme-cyberpunk',
  },
  appletv: {
    name: 'appletv',
    displayName: 'Apple TV Ambient',
    className: 'theme-appletv',
  },
};
