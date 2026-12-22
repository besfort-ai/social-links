import type { IconName } from './icons';

export interface Link {
  /** The name people see. */
  name: string;
  /** What stands next to the name, usually the handle. */
  handle: string;
  url: `https://${string}`;
  icon: IconName;
}

// Where the page is served. Preview pictures and the canonical address need the full URL.
export const address = 'https://besfort.ai/links';

export const profile = {
  name: 'Besfort',
  tagline: 'Connect AI assistants to your IT, with you in control.',
};

// Shown in this order.
export const links: Link[] = [
  { name: 'Website', handle: 'besfort.ai', url: 'https://besfort.ai', icon: 'website' },
  { name: 'GitHub', handle: 'besfort-ai', url: 'https://github.com/besfort-ai', icon: 'github' },
  { name: 'X', handle: '@besfortai', url: 'https://x.com/besfortai', icon: 'x' },
  { name: 'YouTube', handle: '@besfortai', url: 'https://www.youtube.com/@besfortai', icon: 'youtube' },
  { name: 'Bluesky', handle: '@besfort.ai', url: 'https://bsky.app/profile/besfort.ai', icon: 'bluesky' },
  { name: 'Instagram', handle: '@besfortai', url: 'https://www.instagram.com/besfortai/', icon: 'instagram' },
  { name: 'Threads', handle: '@besfortai', url: 'https://www.threads.com/@besfortai', icon: 'threads' },
  { name: 'Reddit', handle: 'u/besfortai', url: 'https://www.reddit.com/user/besfortai/', icon: 'reddit' },
];

// Small print at the bottom of the page.
export const footer = [
  { name: 'Privacy', url: 'https://besfort.ai/privacy' },
  { name: 'Source code', url: 'https://github.com/besfort-ai/social-links' },
];
