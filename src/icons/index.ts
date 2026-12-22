import type { SvgComponent } from 'astro/types';
import bluesky from './bluesky.svg';
import github from './github.svg';
import instagram from './instagram.svg';
import reddit from './reddit.svg';
import threads from './threads.svg';
import website from './website.svg';
import x from './x.svg';
import youtube from './youtube.svg';

// To add an icon, put its SVG in this folder and list it here.
export const icons = {
  bluesky,
  github,
  instagram,
  reddit,
  threads,
  website,
  x,
  youtube,
} satisfies Record<string, SvgComponent>;

export type IconName = keyof typeof icons;
