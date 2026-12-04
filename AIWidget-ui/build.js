const esbuild = require('esbuild');
const less = require('less');
const fs = require('fs');
const path = require('path');

async function compileLess() {
  const lessPath = path.join(__dirname, 'src', 'aiwn.less');
  const cssDir = path.join(__dirname, 'dist');
  const cssPath = path.join(cssDir, 'aiwn.css');

  if (!fs.existsSync(cssDir)) {
    fs.mkdirSync(cssDir, { recursive: true });
  }

  try {
    const lessContent = fs.readFileSync(lessPath, 'utf8');
    const output = await less.render(lessContent, {
      filename: lessPath,
      compress: true
    });
    fs.writeFileSync(cssPath, output.css);
    console.log('Successfully compiled LESS to dist/aiwn.css');
  } catch (error) {
    console.error('Error compiling LESS:', error);
    process.exit(1);
  }
}

async function buildJs() {
  const distDir = path.join(__dirname, 'dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  try {
    await esbuild.build({
      entryPoints: ['src/aiwn.ts'],
      bundle: true,
      minify: true,
      sourcemap: true,
      format: 'iife',
      outfile: 'dist/aiwn.js',
    });
    console.log('Successfully compiled TS to dist/aiwn.js');
  } catch (error) {
    console.error('Error building JavaScript:', error);
    process.exit(1);
  }
}



async function main() {
  console.log('Starting build...');
  await compileLess();
  await buildJs();
  console.log('Build finished successfully!');
}

main();

