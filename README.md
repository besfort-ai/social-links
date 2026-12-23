# Social links

**One page with all your profiles. Point at a link, and the dots gather into its icon.**

![The pointer moves over the links GitHub, YouTube, Bluesky and Website. Each time the dots on the lime panel form that icon.](.github/preview.gif)

Ours is live at [besfort.ai/links](https://besfort.ai/links).

- No cookies, no trackers, nothing loaded from other sites
- The animation is one small script ([`src/board.ts`](src/board.ts)) without any library
- Light and dark, following the system, with a switch for visitors who want the other one
- It stands still for people who prefer less motion, and the page works without JavaScript
- Built with [Astro](https://astro.build) and TypeScript

## Make it yours

1. Copy this repo and run `npm install`.
2. Put your name, address and links in [`src/config.ts`](src/config.ts).
3. Replace the logo in `src/logo.svg` and the pictures in `public/`.
4. Change the colours in `src/styles/tokens.css`, each for light and dark.
5. Run `npm run dev` to see it, and `npm run build` to get the finished files in `dist/`.

You can host `dist/` anywhere. If your page has another path than `/links`, change it in `public/_headers` and `wrangler.jsonc` too. The build tells you if you forget.

An icon is one SVG file in `src/icons/`, 24 by 24 and made of paths only, and one line in `src/icons/index.ts`.

## License

MIT, see [LICENSE](LICENSE). The Sora font is under the SIL Open Font License, see [src/fonts/OFL.txt](src/fonts/OFL.txt). The icons come from [Simple Icons](https://simpleicons.org) (CC0). The Besfort name and logo are not included, see [TRADEMARKS.md](TRADEMARKS.md).
