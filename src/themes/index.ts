export type ThemeName =
  | 'classic'
  | 'oled'
  | 'vintage'
  | 'cyberpunk'
  | 'rainy'
  | 'ocean'
  | 'fireplace'
  | 'forest'
  | 'city'
  | 'space'
  | 'moonlight'
  | 'zen'
  | 'autumn'
  | 'winter'
  | 'spring'
  | 'sunrise'
  | 'sunset'
  | 'aurora'
  | 'wood'
  | 'workspace'
  | 'hacker'
  | 'hud'
  | 'vhs'
  | 'retro_tv'
  | 'galaxy'
  | 'lodge'
  | 'music'
  | 'pixel'
  | 'traditional'
  | 'dynamic'
  | 'appletv';

export interface Theme {
  name: ThemeName;
  displayName: string;
  className: string;
  category: 'Classic' | 'Nature' | 'Ambient' | 'Futuristic' | 'Seasons' | 'Retro' | 'Context-Aware';
}

export const THEMES: Record<ThemeName, Theme> = {
  classic: {
    name: 'classic',
    displayName: 'Classic Flip',
    className: 'theme-classic',
    category: 'Classic',
  },
  oled: {
    name: 'oled',
    displayName: 'OLED Night',
    className: 'theme-oled',
    category: 'Classic',
  },
  vintage: {
    name: 'vintage',
    displayName: 'Vintage Café',
    className: 'theme-vintage',
    category: 'Retro',
  },
  cyberpunk: {
    name: 'cyberpunk',
    displayName: 'Cyberpunk',
    className: 'theme-cyberpunk',
    category: 'Futuristic',
  },
  rainy: {
    name: 'rainy',
    displayName: 'Rainy Window',
    className: 'theme-rainy',
    category: 'Ambient',
  },
  ocean: {
    name: 'ocean',
    displayName: 'Ocean Breeze',
    className: 'theme-ocean',
    category: 'Nature',
  },
  fireplace: {
    name: 'fireplace',
    displayName: 'Fireplace',
    className: 'theme-fireplace',
    category: 'Ambient',
  },
  forest: {
    name: 'forest',
    displayName: 'Forest',
    className: 'theme-forest',
    category: 'Nature',
  },
  city: {
    name: 'city',
    displayName: 'City Lights',
    className: 'theme-city',
    category: 'Ambient',
  },
  space: {
    name: 'space',
    displayName: 'Space',
    className: 'theme-space',
    category: 'Futuristic',
  },
  moonlight: {
    name: 'moonlight',
    displayName: 'Moonlight',
    className: 'theme-moonlight',
    category: 'Nature',
  },
  zen: {
    name: 'zen',
    displayName: 'Japanese Zen',
    className: 'theme-zen',
    category: 'Ambient',
  },
  autumn: {
    name: 'autumn',
    displayName: 'Autumn',
    className: 'theme-autumn',
    category: 'Seasons',
  },
  winter: {
    name: 'winter',
    displayName: 'Winter',
    className: 'theme-winter',
    category: 'Seasons',
  },
  spring: {
    name: 'spring',
    displayName: 'Spring',
    className: 'theme-spring',
    category: 'Seasons',
  },
  sunrise: {
    name: 'sunrise',
    displayName: 'Sunrise',
    className: 'theme-sunrise',
    category: 'Nature',
  },
  sunset: {
    name: 'sunset',
    displayName: 'Sunset',
    className: 'theme-sunset',
    category: 'Nature',
  },
  aurora: {
    name: 'aurora',
    displayName: 'Aurora',
    className: 'theme-aurora',
    category: 'Futuristic',
  },
  wood: {
    name: 'wood',
    displayName: 'Wooden Desk',
    className: 'theme-wood',
    category: 'Retro',
  },
  workspace: {
    name: 'workspace',
    displayName: 'Minimal Workspace',
    className: 'theme-workspace',
    category: 'Classic',
  },
  hacker: {
    name: 'hacker',
    displayName: 'Hacker Mode',
    className: 'theme-hacker',
    category: 'Futuristic',
  },
  hud: {
    name: 'hud',
    displayName: 'Sci-Fi HUD',
    className: 'theme-hud',
    category: 'Futuristic',
  },
  vhs: {
    name: 'vhs',
    displayName: 'VHS Retro',
    className: 'theme-vhs',
    category: 'Retro',
  },
  retro_tv: {
    name: 'retro_tv',
    displayName: 'Retro TV',
    className: 'theme-retro_tv',
    category: 'Retro',
  },
  galaxy: {
    name: 'galaxy',
    displayName: 'Galaxy',
    className: 'theme-galaxy',
    category: 'Futuristic',
  },
  lodge: {
    name: 'lodge',
    displayName: 'Mountain Lodge',
    className: 'theme-lodge',
    category: 'Ambient',
  },
  music: {
    name: 'music',
    displayName: 'Music Visualizer',
    className: 'theme-music',
    category: 'Ambient',
  },
  pixel: {
    name: 'pixel',
    displayName: 'Pixel Game',
    className: 'theme-pixel',
    category: 'Retro',
  },
  traditional: {
    name: 'traditional',
    displayName: 'Traditional Japanese',
    className: 'theme-traditional',
    category: 'Retro',
  },
  dynamic: {
    name: 'dynamic',
    displayName: 'Dynamic Context',
    className: 'theme-dynamic',
    category: 'Context-Aware',
  },
  appletv: {
    name: 'appletv',
    displayName: 'Apple TV Ambient',
    className: 'theme-appletv',
    category: 'Ambient',
  },
};
