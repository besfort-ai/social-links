# Social links

One page with all your profiles. Ours is [besfort.ai/links](https://besfort.ai/links).

![The page on a desktop screen](.github/preview.png)

Built with [Astro](https://astro.build) and TypeScript. Point at a link and the dots gather into its icon. The animation is one small script of our own ([`src/board.ts`](src/board.ts)) without any library. It rests when nothing happens, and it stays still for people who prefer less motion. The page also works without JavaScript. No cookies, no trackers, nothing loaded from other sites.

## Use it for your own links

1. Copy this repo and run `npm install`.
2. Put your name, address and links in [`src/config.ts`](src/config.ts).
3. Replace the logo in `src/logo.svg` and the pictures in `public/`.
4. Change the colours in `src/styles/tokens.css`.
5. Run `npm run dev` to see it, and `npm run build` to get the finished files in `dist/`.

You can host `dist/` anywhere. If your page has another path than `/links`, change it in `public/_headers` and `wrangler.jsonc` too. The build tells you if you forget.

An icon is one SVG file in `src/icons/`, 24 by 24 and made of paths only, and one line in `src/icons/index.ts`.

## Licence

MIT, see [LICENSE](LICENSE). The Sora font is under the SIL Open Font License, see [src/fonts/OFL.txt](src/fonts/OFL.txt). The icons come from [Simple Icons](https://simpleicons.org) (CC0). The Besfort name and logo are not included, see [TRADEMARKS.md](TRADEMARKS.md).
