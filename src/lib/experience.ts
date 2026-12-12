import { create } from 'zustand';

export const presets = ['Eco', 'Balanced', 'High', 'Ultra'] as const;
export const choices = ['Auto', ...presets] as const;
export type Quality = (typeof choices)[number];
type State = {
  chapter: number;
  quality: Quality;
  level: number;
  mode: 'loading' | 'live' | 'still' | 'reduced' | 'unavailable';
  paused: boolean;
};
export const useExperience = create<State>(() => ({
  chapter: 0,
  quality: 'Auto',
  level: 1,
  mode: 'loading',
  paused: false,
}));
export const update = useExperience.setState;

// Mutable input channels avoid scheduling a React render for each camera frame.
export const flight = {
  progress: 0,
  velocity: 0,
  x: 0,
  y: 0,
  hover: 0,
  selected: -1,
  zoom: 0,
  time: 0,
  render: null as null | ((time: number) => void),
};
export function selectWorld(index: number) {
  flight.selected = index;
  flight.zoom = 0;
}
export function hoverWorld(index: number) {
  flight.hover = index;
}
export function zoomWorld(dt: number) {
  flight.zoom =
    flight.selected >= 0 ? Math.min(1, flight.zoom + dt * 1.72) : flight.zoom * Math.exp(-20 * dt);
}
export function initialLevel() {
  return matchMedia('(pointer: coarse)').matches || innerWidth < 720
    ? 0
    : navigator.hardwareConcurrency >= 8
      ? 2
      : 1;
}
export function setQuality(quality: Quality) {
  update({ quality, level: quality === 'Auto' ? initialLevel() : presets.indexOf(quality) });
  try {
    localStorage.setItem('horizon-quality', quality);
  } catch {}
}
