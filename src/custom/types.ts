// Custom effects: Remotion components dropped into the custom-effects/ folder.
import type { Field } from '../effects/registry.ts';

/** what the scanner extracted from a component file's `export const meta` */
export interface CustomMeta {
  /** effect type and preset id, e.g. "c-news-card" (effects) or "v-intro" (video clips) */
  type: string;
  /** "effect" = overlay effect in the library; "clip" = rendered into a video clip (custom-effects/clips/) */
  kind?: 'effect' | 'clip';
  /** file path inside custom-effects/ */
  file: string;
  label: string;
  icon: string;
  seconds: number;
  fields: Field[];
  defaults: Record<string, any>;
  description?: string;
}
