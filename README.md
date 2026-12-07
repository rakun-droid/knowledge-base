# 🧠 Knowledge Base

Kumpulan catatan pribadi (format Markdown) yang dirakit jadi **situs statis** — bisa dibuka lokal atau di-host **gratis** di GitHub Pages.

## Cara Pakai

1. Tulis catatan: buat file `.md` di folder `notes/` (mulai dengan `# Judul`)
2. Rakit situs:

```bash
node generate.js   # atau: npm run build
```

3. Buka `dist/index.html` di browser

## Host Gratis di GitHub Pages

```bash
cd dist
git init && git add . && git commit -m "knowledge base"
git branch -M gh-pages
git remote add origin https://github.com/USERNAME/knowledge-base.git
git push -u origin gh-pages
```

Lalu di GitHub → Settings → Pages → Source: `gh-pages`.
Situs kamu online di `https://USERNAME.github.io/knowledge-base` — tanpa biaya, tanpa server.

## Fitur

- Markdown mini: judul, tebal, miring, `kode`, link, list
- Sidebar daftar catatan + jumlah kata
- Output: `dist/index.html` + `dist/data.json` (mudah dipakai aplikasi lain)
