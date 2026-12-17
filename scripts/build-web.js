// Web 版とアプリ（Android）に使うファイルを www/ にまとめる。アプリ用は --app を付ける
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'www');
fs.rmSync(out, { recursive: true, force: true });
for (const item of ['index.html', 'style.css', 'game.js', 'ads.js', 'lang', 'vendor', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png']) {
  const src = path.join(root, item);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(out, item), { recursive: true });
}
// Google Play 用のビルドでは本番の広告を使う
const mode = process.env.ADMOB_MODE === 'production' ? 'production' : 'test';
fs.writeFileSync(path.join(out, 'ads-config.js'), `// ビルド時に生成\nwindow.AD_MODE = '${mode}';\n`);
// タイトル画面に出すバージョン（CI では VERSION_NAME / VERSION_CODE を使う）
const version = process.env.VERSION_CODE
  ? `v${process.env.VERSION_NAME || require('../package.json').version} (build ${process.env.VERSION_CODE})`
  : 'dev';
fs.writeFileSync(path.join(out, 'build-info.js'), `// ビルド時に生成\nwindow.APP_VERSION = '${version}';\n`);
// アプリに入れるときは、Web 版だけの要素（Google Play へのリンク、テスト・撮影用の window.__pizzaiolo など）を
// ファイルから取り除く。非表示にするだけだと「審査で見えない機能」が入ったままになる（App Store Guideline 5.6）ため。
// 印は、その行に「@web-only」、または「@web-only-start」〜「@web-only-end」で囲む
const app = process.argv.includes('--app');
if (app) {
  const langFiles = fs.readdirSync(path.join(out, 'lang')).filter((f) => f.endsWith('.js')).map((f) => `lang/${f}`);
  for (const file of ['index.html', 'game.js', ...langFiles]) {
    const f = path.join(out, file);
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    const kept = [];
    let skipping = false, removed = 0;
    for (const l of lines) {
      if (l.includes('@web-only-start')) { skipping = true; removed++; continue; }
      if (l.includes('@web-only-end')) { skipping = false; removed++; continue; }
      if (skipping || l.includes('@web-only')) { removed++; continue; }
      kept.push(l);
    }
    if (!removed) throw new Error(`@web-only not found in ${file}`);
    if (skipping) throw new Error(`@web-only-start without @web-only-end in ${file}`);
    fs.writeFileSync(f, kept.join('\n'));
  }
}
console.log(`built web assets into www/ (${app ? 'app' : 'web'}, ads: ${mode}, version: ${version})`);
