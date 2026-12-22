// Runs after every build. The page must load without any help from other sites and without
// inline code, because the security headers block both, and every file it asks for must exist.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { address } from '../src/config.ts';

const { origin, pathname } = new URL(address);
const base = pathname.replace(/\/$/, '');
const problems: string[] = [];

for (const page of readdirSync('dist').filter((name) => name.endsWith('.html'))) {
  const html = readFileSync(`dist/${page}`, 'utf8');

  if (/<script(?![^>]*\ssrc=)|<style|\sstyle=|\son\w+=/i.test(html)) problems.push(`${page}: inline code`);

  for (const [, url = ''] of html.matchAll(/<(?:link|img|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const { origin: from, pathname: path } = new URL(url, address);
    if (from !== origin) problems.push(`${page}: loads ${url} from another site`);
    else if (path !== pathname && !(path.startsWith(`${base}/`) && existsSync(`dist${path.slice(base.length)}`)))
      problems.push(`${page}: ${url} does not exist`);
  }
}

// The path is also written down in two files that can't read config.ts.
const headers = readFileSync('dist/_headers', 'utf8');
if (!headers.includes(`\n${base}/_astro/*\n`)) problems.push(`public/_headers: use ${base}/_astro/*`);
const wrangler = readFileSync('wrangler.jsonc', 'utf8');
if (!wrangler.includes(`"base_path": "${base || '/'}"`)) problems.push(`wrangler.jsonc: use base_path ${base || '/'}`);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Build check passed.');
