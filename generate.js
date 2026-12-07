// Knowledge Base Generator
// Baca semua catatan .md di folder notes/ → jadi situs statis di dist/
// Jalankan: node generate.js   (atau: npm run build)
const fs = require('fs');
const path = require('path');

const NOTES_DIR = path.join(__dirname, 'notes');
const DIST_DIR = path.join(__dirname, 'dist');

// Markdown mini → HTML (cukup untuk: judul, tebal, miring, kode, list, link)
function md2html(md) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const lines = esc(md).split('\n');
  let html = '', inList = false;
  for (const line of lines) {
    const fmt = l => l
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
    const h = line.match(/^(#{1,3})\s+(.*)/);
    const li = line.match(/^\s*[-*]\s+(.*)/);
    if (li) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${fmt(li[1])}</li>`; continue; }
    if (inList) { html += '</ul>'; inList = false; }
    if (h) html += `<h${h[1].length}>${fmt(h[2])}</h${h[1].length}>`;
    else if (line.trim() === '') html += '';
    else html += `<p>${fmt(line)}</p>`;
  }
  if (inList) html += '</ul>';
  return html;
}

console.log('=== Knowledge Base Generator ===\n');
fs.mkdirSync(NOTES_DIR, { recursive: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

const files = fs.readdirSync(NOTES_DIR).filter(f => f.endsWith('.md'));
if (files.length === 0) {
  fs.writeFileSync(path.join(NOTES_DIR, 'contoh-welcome.md'),
    `# Selamat Datang 👋\n\nIni contoh catatan pertamamu.\n\n## Cara pakai\n\n- Buat file **.md** baru di folder \`notes/\`\n- Jalankan lagi \`node generate.js\`\n- Catatan otomatis muncul di situs\n\n\`kode\` juga didukung, *miring* dan **tebal** juga.`);
  console.log('Folder notes/ masih kosong — contoh catatan dibuat. Isi folder itu dengan catatan .md kamu!');
}
const notes = files.map(f => {
  const md = fs.readFileSync(path.join(NOTES_DIR, f), 'utf8');
  const title = (md.match(/^#\s+(.+)/m) || [, f.replace('.md', '')])[1].trim();
  return { file: f, title, html: md2html(md), words: md.split(/\s+/).filter(Boolean).length };
});
console.log(`Ditemukan ${notes.length} catatan\n`);

const dataJs = JSON.stringify(notes.map(n => ({ file: n.file, title: n.title, html: n.html, words: n.words })));
fs.writeFileSync(path.join(DIST_DIR, 'data.json'), dataJs);

const indexHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Personal Knowledge Base</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f7fafc; display: flex; min-height: 100vh; }
    aside { width: 260px; background: #2d3748; color: #e2e8f0; padding: 20px; }
    aside h1 { font-size: 18px; margin-bottom: 16px; }
    aside a { display: block; padding: 8px 10px; border-radius: 6px; color: #cbd5e0; text-decoration: none; font-size: 14px; margin-bottom: 2px; cursor: pointer; }
    aside a:hover, aside a.active { background: #4a5568; color: #fff; }
    main { flex: 1; padding: 32px 40px; max-width: 820px; }
    article { background: #fff; border-radius: 10px; padding: 28px; box-shadow: 0 1px 4px rgba(0,0,0,.06); line-height: 1.7; color: #2d3748; }
    article h1, article h2, article h3 { color: #1a202c; margin: 16px 0 8px; }
    article p, article ul { margin: 8px 0; }
    article code { background: #edf2f7; padding: 2px 6px; border-radius: 4px; font-size: 13px; }
    article a { color: #2b6cb0; }
    .empty { color: #a0aec0; }
  </style>
</head>
<body>
  <aside>
    <h1>📚 Knowledge Base</h1>
    <nav id="nav"></nav>
  </aside>
  <main><article id="content" class="empty">Pilih catatan di kiri…</article></main>
  <script>
    const notes = DATA_PLACEHOLDER;
    const nav = document.getElementById('nav');
    const content = document.getElementById('content');
    notes.forEach((n, i) => {
      const a = document.createElement('a');
      a.textContent = n.title + '  (' + n.words + ' kata)';
      a.onclick = () => {
        document.querySelectorAll('aside a').forEach(x => x.classList.remove('active'));
        a.classList.add('active');
        content.className = ''; content.innerHTML = n.html;
      };
      nav.appendChild(a);
      if (i === 0) a.onclick();
    });
  </script>
</body>
</html>`;
fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexHtml.replace('DATA_PLACEHOLDER', dataJs));

console.log('Static site generated di:', DIST_DIR);
console.log('Buka dist/index.html di browser, atau host gratis di GitHub Pages!');
