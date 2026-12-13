// Canvas dimensions and shared game constants

export const W = 1280,
H = 800,
DAY_START = 6,
DAY_END = 19,
DAY_SECONDS = 360;

export const COLORS = {
  ink: '#17363a',
  paper: '#f8efd9',
  teal: '#15545a',
  amber: '#ffc05b',
  wood: '#805137'
};

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const lerp = (a, b, t) => a + (b -a) * t;

export function hourLabel(h){
  const n = Math.floor(h),
  m = Math.floor((h -n) * 60);
  return `${String(n).padStart(2,'0')}:${String(m).padStart(2,'0')}`
}
