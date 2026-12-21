// Genera las páginas públicas que pide App Store Connect (política de privacidad y soporte).
// La política sale del mismo JSON que lee la app (`src/features/legal/privacy-policy.json`) y los
// colores de `design/tokens.json`, así no hay textos ni valores duplicados.
//
//   node scripts/build-legal-site.mjs [carpeta de salida]   (por defecto: dist-legal)

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] ?? join(root, 'dist-legal'));
const readJson = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));

const policy = readJson('src/features/legal/privacy-policy.json');
const { color } = readJson('design/tokens.json');

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const css = `
  :root { color-scheme: light; }
  body { margin: 0; background: ${color.cream}; color: ${color.navy};
    font: 17px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  header { background: ${color.navy}; color: ${color.cream}; padding: 20px 24px; }
  header a { color: ${color.cream}; text-decoration: none; font-weight: 800; letter-spacing: .02em; }
  main { max-width: 680px; margin: 0 auto; padding: 32px 24px 64px; }
  h1 { font-size: 34px; line-height: 1.1; margin: 0 0 8px; }
  h2 { font-size: 20px; margin: 32px 0 8px; }
  p { margin: 0 0 12px; color: ${color.graphite}; }
  .meta { color: ${color.slate}; font-size: 15px; }
  a { color: ${color.navy}; }
  footer { max-width: 680px; margin: 0 auto; padding: 0 24px 40px; color: ${color.slate}; font-size: 14px; }
`;

const page = (title, body) => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} · PUNTO.</title>
<style>${css}</style>
</head>
<body>
<header><a href="index.html">PUNTO.</a></header>
<main>
${body}
</main>
<footer><a href="privacidad.html">Política de privacidad</a> · <a href="soporte.html">Soporte</a></footer>
</body>
</html>
`;

const mail = escapeHtml(policy.contactEmail);

const privacy = page(
  policy.title,
  [
    `<h1>${escapeHtml(policy.title)}</h1>`,
    `<p class="meta">Actualizada el ${escapeHtml(policy.updated)}</p>`,
    `<p>${escapeHtml(policy.intro)}</p>`,
    ...policy.sections.flatMap((section) => [
      `<h2>${escapeHtml(section.heading)}</h2>`,
      ...section.paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`),
    ]),
    `<h2>Contacto</h2>`,
    `<p><a href="mailto:${mail}">${mail}</a></p>`,
  ].join('\n'),
);

const support = page(
  'Soporte',
  [
    `<h1>Soporte</h1>`,
    `<p>¿Algo no anda, tenés una duda o querés pedirnos algo sobre tus datos? Escribinos y te respondemos lo antes posible.</p>`,
    `<p><a href="mailto:${mail}">${mail}</a></p>`,
    `<h2>Preguntas frecuentes</h2>`,
    `<p><strong>¿Cómo elimino mi cuenta?</strong> Desde Perfil, Ajustes, Eliminar cuenta. Se borra al instante y no hace falta escribirnos.</p>`,
    `<p><strong>¿No me llega el código?</strong> Revisá la carpeta de spam y esperá un minuto antes de pedir otro.</p>`,
  ].join('\n'),
);

const home = page(
  'PUNTO.',
  [
    `<h1>Cada partido cuenta.</h1>`,
    `<p>PUNTO. es la app donde tu grupo de pádel guarda su historia: partidos, rankings, duplas y cara a cara.</p>`,
    `<p><a href="privacidad.html">Política de privacidad</a> · <a href="soporte.html">Soporte</a></p>`,
  ].join('\n'),
);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), home);
writeFileSync(join(out, 'privacidad.html'), privacy);
writeFileSync(join(out, 'soporte.html'), support);
console.log(`Páginas generadas en ${out}`);
