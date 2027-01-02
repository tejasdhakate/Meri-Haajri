import { PersonalAppState } from '../types';

export function buildSeedState(): PersonalAppState {
  return {
    profile: {
      name: '',
      trade: '',
      dailyWage: 0,
      shiftHours: 8,
      defaultOtMultiplier: 1.5,
      defaultOtFixedAmount: 0,
      theme: 'dark',
      wageHistory: [],
    },
    days: {},
    advances: [],
  };
}
