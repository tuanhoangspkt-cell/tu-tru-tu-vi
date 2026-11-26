const fs = require('fs');
const path = require('path');

const baseDir = __dirname;
const htmlDevPath = path.join(baseDir, 'index.dev.html');
const htmlPath = fs.existsSync(htmlDevPath) ? htmlDevPath : path.join(baseDir, 'index.html');
const cssPath = path.join(baseDir, 'styles.css');

const scriptFiles = [
  'js/lunar-engine.js',
  'js/bazi-engine.js',
  'js/tuvi-engine.js',
  'js/knowledge-base.js',
  'js/deep-analysis-engine.js',
  'js/advanced-tools-engine.js',
  'js/western-astrology-engine.js',
  'js/app.js'
];

let html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');

// Replace stylesheet link (use callback to avoid $ replacement patterns in CSS)
html = html.replace('<link rel="stylesheet" href="styles.css" />', () => `<style>\n${css}\n</style>`);

// Build combined scripts
let combinedScripts = '';
for (const rel of scriptFiles) {
  const content = fs.readFileSync(path.join(baseDir, rel), 'utf8');
  combinedScripts += `\n/* ========== ${rel} ========== */\n${content}\n`;
}

// Replace script tags with single inline script (use callback to avoid $1/$&/$`/$' corruption!)
const scriptTagsRegex = /<script src="js\/lunar-engine\.js"><\/script>[\s\S]*?<script src="js\/app\.js"><\/script>/;
html = html.replace(scriptTagsRegex, () => `<script>\n${combinedScripts}\n</script>`);

const outPath1 = path.join(baseDir, 'huyen-khong-standalone.html');
fs.writeFileSync(outPath1, html, 'utf8');
fs.writeFileSync(path.join(baseDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(baseDir, 'huyen_khong_menh_ly.html'), html, 'utf8');
console.log('Successfully bundled to:', outPath1, 'index.html, and huyen_khong_menh_ly.html Size:', fs.statSync(outPath1).size);

const outPath2 = 'C:\\Users\\MY PC\\.gemini\\antigravity\\brain\\f47a9b70-ff0e-44b1-9a40-5f7c794abda9\\huyen_khong_menh_ly.html';
try {
  fs.writeFileSync(outPath2, html, 'utf8');
  console.log('Successfully written artifact to:', outPath2, 'Size:', fs.statSync(outPath2).size);
} catch (e) {
  console.error('Failed writing artifact:', e.message);
}
