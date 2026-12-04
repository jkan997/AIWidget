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

function copyToTarget() {
  const targetDir = '/Users/jakaniew/git/Private/ShareMapTraveller/ShareMapTraveller-fb/js/lib/aiwn';
  console.log(`Copying built assets to ${targetDir}...`);
  try {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    fs.copyFileSync(
      path.join(__dirname, 'dist', 'aiwn.js'),
      path.join(targetDir, 'aiwn.js')
    );
    fs.copyFileSync(
      path.join(__dirname, 'dist', 'aiwn.css'),
      path.join(targetDir, 'aiwn.css')
    );
    console.log('Successfully copied assets to target directory!');
  } catch (error) {
    console.error('Error copying assets to target directory:', error);
  }
}

function copyBackendToNode() {
  const sourceDir = path.join(__dirname, 'backend');
  const targetDir = '/Users/jakaniew/git/Private/ShareMapTraveller/ShareMapTraveller-node/aiwn';

  console.log(`Copying backend runtime files to ${targetDir}...`);
  try {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const items = fs.readdirSync(sourceDir);
    for (const item of items) {
      // Exclude test files, docs, node_modules, and hidden files
      if (
        item.startsWith('test_') ||
        item.endsWith('.test.js') ||
        item === 'docs' ||
        item === 'node_modules' ||
        item.startsWith('.')
      ) {
        continue;
      }

      const srcPath = path.join(sourceDir, item);
      const destPath = path.join(targetDir, item);

      const stats = fs.statSync(srcPath);
      if (stats.isDirectory()) {
        fs.cpSync(srcPath, destPath, { recursive: true });
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
    console.log('Successfully copied backend runtime files to target directory!');
  } catch (error) {
    console.error('Error copying backend files to target directory:', error);
  }
}

async function main() {
  console.log('Starting build...');
  await compileLess();
  await buildJs();
  copyToTarget();
  copyBackendToNode();
  console.log('Build finished successfully!');
}

main();

