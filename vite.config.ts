import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { WORLDS } from './src/site/work.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const escapeHtml = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Gives each project and the resume their own HTML file, because LinkedIn and WhatsApp don't run JavaScript to read previews. */
function linkPreviews(origin: string): Plugin {
  return {
    name: 'link-previews',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist');
      const source = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
      const absolute = (html: string) => html.replace(/content="(\/og\/[^"]+)"/g, `content="${origin}$1"`);
      const pages = [
        { dir: 'recruiter', title: 'For recruiters | Dhaval Thakor', text: 'Dhaval Thakor in 60 seconds: best projects, skills and contact details.', alt: '', image: '/og/home.png' },
        { dir: 'resume', title: 'Resume | Dhaval Thakor', text: 'Read or download Dhaval Thakor’s resume.', alt: '', image: '/og/home.png' },
        ...WORLDS.map((w) => ({
          dir: `projects/${w.slug}`,
          title: `${w.name} | Dhaval Thakor`,
          text: w.intro,
          alt: `${w.name}: ${(w.headline ?? w.verb).replace('\n', ' ')}`,
          image: fs.existsSync(path.join(dist, 'og', `${w.id}.png`)) ? `/og/${w.id}.png` : '/og/home.png',
        })),
      ];
      for (const page of pages) {
        const title = escapeHtml(page.title);
        const text = escapeHtml(page.text);
        const html = source
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/((?:name|property)="(?:og:title|twitter:title)" content=")[^"]*/g, `$1${title}`)
          .replace(/((?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*/g, `$1${text}`)
          .replace(/((?:og|twitter):image:alt" content=")([^"]*)/g, (_, start: string, old: string) => start + (escapeHtml(page.alt) || old))
          .replaceAll('/og/home.png', page.image);
        const dir = path.join(dist, page.dir);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), absolute(html));
      }
      fs.writeFileSync(path.join(dist, 'index.html'), absolute(source));
      if (!origin) {
        fs.rmSync(path.join(dist, 'sitemap.xml'), { force: true });
        console.warn('VITE_SITE_URL is not set: link previews may not show images, and no sitemap was made.');
        return;
      }
      const map = path.join(dist, 'sitemap.xml');
      fs.writeFileSync(map, fs.readFileSync(map, 'utf8').replaceAll('<loc>/', `<loc>${origin}/`));
      fs.appendFileSync(path.join(dist, 'robots.txt'), `\nSitemap: ${origin}/sitemap.xml\n`);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), linkPreviews((loadEnv(mode, __dirname, 'VITE_').VITE_SITE_URL ?? '').replace(/\/+$/, ''))],
}));
