// Monta a pasta www/ (o que vai dentro do app) a partir do index.html da raiz,
// trocando tudo que vinha da internet por arquivos locais.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

rmSync('www', { recursive: true, force: true });
mkdirSync('www/fonts', { recursive: true });

let html = readFileSync('index.html', 'utf8');
const swap = (re, text) => {
  if (!re.test(html)) throw new Error(`Trecho não encontrado no index.html: ${re}`);
  html = html.replace(re, () => text);
};
swap(/<script src="https:\/\/cdn\.tailwindcss\.com[^>]*><\/script>/, '');
swap(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts.css" />');
html = html.replace(/\s*<link rel="preconnect"[^>]*>/g, '');
// O CDN injeta o Tailwind no fim do <head>; mantém a mesma ordem de prioridade.
swap(/<\/head>/, '<link rel="stylesheet" href="tailwind.css" />\n</head>');
swap(/<\/body>/, '<script src="native.js"></script>\n</body>');
if (/(src|href)="https?:/.test(html)) throw new Error('Ainda há recurso externo no index.html');
writeFileSync('www/index.html', html);

let css = '';
for (const w of [500, 600, 700, 800]) {
  const f = `inter-latin-${w}-normal.woff2`;
  cpSync(`node_modules/@fontsource/inter/files/${f}`, `www/fonts/${f}`);
  css += `@font-face{font-family:Inter;font-weight:${w};src:url(fonts/${f}) format("woff2")}\n`;
}
writeFileSync('www/fonts.css', css);

execFileSync('npx', ['tailwindcss', '-i', 'src/tailwind.css', '-o', 'www/tailwind.css', '--content', './index.html', '--minify'], { stdio: 'inherit' });
await build({
  entryPoints: ['src/native.js'], outfile: 'www/native.js', bundle: true, minify: true, format: 'iife', target: 'chrome89',
  define: { __ADS_TESTING__: String(process.env.ADS_TESTING === '1') }
});
cpSync('privacidade.html', 'www/privacidade.html');
