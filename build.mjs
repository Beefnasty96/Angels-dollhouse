// Bundles the game into web/ (used by the browser) and copies it into the Android app.
import * as esbuild from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const options = {
  entryPoints: ['src/main.js'],
  bundle: true,
  outfile: 'web/app.js',
  format: 'iife',
  target: 'chrome110',
  legalComments: 'none',
};

if (process.argv.includes('--serve')) {
  const ctx = await esbuild.context({ ...options, sourcemap: 'inline' });
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'web', port: 8080 });
  console.log(`Dollhouse running at http://localhost:${port}`);
} else {
  await esbuild.build({ ...options, minify: true });
  const assets = 'android/app/src/main/assets/web';
  rmSync(assets, { recursive: true, force: true });
  mkdirSync(assets, { recursive: true });
  cpSync('web', assets, { recursive: true });
  console.log('Built web/app.js and copied it into the Android app');
}
