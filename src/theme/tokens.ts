export interface ThemeColors {
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  primary: string;
  effortFill: string;
  effortTrack: string;
  border: string;
  error: string;
  errorBackground: string;
  buttonTextOnSurface: string;
}

export const lightColors: ThemeColors = {
  background: '#F3F5FA',
  surface: '#FFFFFF',
  textPrimary: '#161B2E',
  textSecondary: '#5B6380',
  primary: '#2340C8',
  effortFill: '#FFB627',
  effortTrack: '#E6EAF3',
  border: '#D5DCEB',
  error: '#B3261E',
  errorBackground: '#FDECEA',
  buttonTextOnSurface: '#2340C8',
};

export const darkColors: ThemeColors = {
  background: '#0F1424',
  surface: '#1A2138',
  textPrimary: '#EEF1FA',
  textSecondary: '#A6AEC9',
  primary: '#8EA2FF',
  effortFill: '#FFC54D',
  effortTrack: '#2A3454',
  border: '#323E63',
  error: '#FF8A80',
  errorBackground: '#3A1F22',
  buttonTextOnSurface: '#8EA2FF',
};

export const spacing = {
  xs: 8,
  sm: 16,
  screenPadding: 20,
  md: 24,
  lg: 32,
  xl: 40,
} as const;

export const radius = {
  input: 12,
  panel: 20,
  segment: 3,
  block: 6,
} as const;

export const fontFamily = {
  displaySemiBold: 'BricolageGrotesque_600SemiBold',
  displayBold: 'BricolageGrotesque_700Bold',
  bodyRegular: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
} as const;

export const fontSize = {
  hero: 48,
  title: 24,
  body: 16,
  helper: 14,
} as const;
