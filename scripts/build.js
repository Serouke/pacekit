import { build } from 'esbuild';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const sha = process.env.GITHUB_SHA ?? 'local';
const release = process.env.GITHUB_REF_TYPE === 'tag';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const version = release ? process.env.GITHUB_REF_NAME : 'v' + pkg.version + '+' + sha.slice(0, 7);
if (!/^v\d+\.\d+\.\d+(\+(local|[0-9a-f]{7}))?$/.test(version)) {
  throw new Error('Invalid build version');
}
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await build({
  entryPoints: ['src/app.js'],
  outdir: 'dist',
  bundle: true,
  minify: true,
  target: 'es2022',
});
const html = await readFile('src/index.html', 'utf8');
await writeFile('dist/index.html', html.replace('__VERSION__', version));
await writeFile('dist/version.json', JSON.stringify({ version, sha }, null, 2) + '\n');
console.log('PaceKit', version);
