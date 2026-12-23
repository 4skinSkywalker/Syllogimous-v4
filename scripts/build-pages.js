// Angular clears its output directory on build. Preserve the separately built
// historical interface when regenerating the GitHub Pages site.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const docs = path.join(root, 'docs');
const oldUi = path.join(docs, 'old-ui');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'syllogimous-pages-'));
const backup = path.join(temp, 'old-ui');
const hadOldUi = fs.existsSync(oldUi);

try {
  if (hadOldUi) fs.cpSync(oldUi, backup, { recursive: true });
  const result = spawnSync(process.execPath, [
    path.join(root, 'node_modules/@angular/cli/bin/ng.js'), 'build',
    `--configuration=${process.argv[2] || 'production'}`,
    '--output-path', 'docs', '--base-href', '/Syllogimous-v4/'
  ], { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Angular build failed: ${result.status}`);
  // GitHub Pages serves only the root 404.html for missing nested routes.
  // Redirect legacy routes to their own entry point, which restores the URL.
  const fallback = `<script>(function(){var p='/Syllogimous-v4/old-ui/';if(location.pathname.startsWith(p)){var u=location.pathname+location.search+location.hash;location.replace(p+'?__old_ui_route='+encodeURIComponent(u));}})();</script>`;
  const index = fs.readFileSync(path.join(docs, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(docs, '404.html'), index.replace('</head>', fallback + '</head>'));
} finally {
  if (hadOldUi && fs.existsSync(backup)) {
    fs.mkdirSync(docs, { recursive: true });
    fs.cpSync(backup, oldUi, { recursive: true });
  }
  fs.rmSync(temp, { recursive: true, force: true });
}
