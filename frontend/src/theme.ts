export const COLORS = {
  primaryBg: '#0B1F4A',
  cardBg: '#112255',
  gold: '#F5C518',
  pink: '#E8748A',
  cream: '#FDF3E3',
  creamFaded: 'rgba(253, 243, 227, 0.7)',
  success: '#4CAF50',
  warning: '#FF9800',
  danger: '#F44336',
  borderGold: 'rgba(245, 197, 24, 0.3)',
  inputBg: 'rgba(253, 243, 227, 0.08)',
  inputBorder: 'rgba(245, 197, 24, 0.4)',
};

export const SHADOWS = {
  cardGlow: {
    shadowColor: '#F5C518',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  } as const,
};

export const FONTS = {
  heading: 'PlayfairDisplay_700Bold',
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
};

export const CATEGORY_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#F39C12', '#E17055', '#A29BFE', '#00B894',
  '#FD79A8', '#6C5CE7', '#00CEC9', '#E84393', '#2ED573',
];

export const formatAmount = (amount: number) => {
  return new Intl.NumberFormat('en-IN').format(Math.round(amount));
};
