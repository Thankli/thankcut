// One icon set (lucide), one size and stroke everywhere; icons take the colour of their text.
import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { AudioLines, BarChart3, Camera, Clapperboard, Image as ImageIcon, Puzzle, Sparkles, Type } from 'lucide-react';
import { CATEGORIES, PRESETS, type Category } from '../effects/registry';

export const Ic: React.FC<{ i: LucideIcon; s?: number; className?: string }> = ({ i: C, s = 16, className }) => (
  <C size={s} strokeWidth={1.5} aria-hidden className={className} />
);

/** effect library category → icon (replaces the per-preset emoji) */
export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  camera: Camera,
  text: Type,
  scene: Clapperboard,
  image: ImageIcon,
  chart: BarChart3,
  effect: Sparkles,
  custom: Puzzle,
  sound: AudioLines,
};

/**
 * Timeline colours: one muted hue per kind of clip, so the timeline reads at a glance without
 * shouting. Kept cool and low in saturation so the orange accent (playhead, selection) stays unique.
 */
export const CATEGORY_COLOR: Record<Category, string> = {
  camera: '#5f5786',
  text: '#3b706e',
  scene: '#73546c',
  image: '#47638a',
  chart: '#66703f',
  effect: '#535b70',
  custom: '#4b6a5d',
  sound: '#4f6b78',
};
const LANE_COLOR: Record<string, string> = { clip: '#3a5573', audioClip: '#3b6450', subtitle: '#3a3b40', sfx: '#4f6b78' };

const categoryOfType = new Map<string, Category>();
for (const p of PRESETS) if (!categoryOfType.has(p.type)) categoryOfType.set(p.type, p.category);

export const categoryOf = (type: string): Category | undefined => categoryOfType.get(type) ?? (type.startsWith('c-') ? 'custom' : undefined);

export const clipColor = (type: string) => LANE_COLOR[type] ?? CATEGORY_COLOR[categoryOf(type) ?? 'effect'];

export const categoryLabel = (c: Category) => CATEGORIES.find((x) => x.id === c)?.label ?? c;
