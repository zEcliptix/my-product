const { mkdirSync, copyFileSync, rmSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const outDir = join('dist', 'dealscope-pilot');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
['index.html', 'styles.css', 'script.js', 'README.md'].forEach((file) => copyFileSync(file, join(outDir, file)));
writeFileSync(join(outDir, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
writeFileSync(join(outDir, 'DEPLOY-NETLIFY-DROP.txt'), `DealScope pilot static artifact\n\nConcrete handoff path: Netlify Drop\n1. Open https://app.netlify.com/drop in the owner browser.\n2. Drag this dist/dealscope-pilot folder onto the drop target.\n3. Copy the generated public Netlify URL.\n4. Update loop/loop-57a02b72a8/deploy.json.url only after the URL loads publicly.\n\nThis artifact is pilot-only/noindex and contains no public signup claims.\n`);
console.log(`Built static deploy artifact at ${outDir}`);
