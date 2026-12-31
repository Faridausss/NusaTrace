# NusaTrace: KTP Digital Kopi Rakyat

Prototipe interaktif sistem ketelusuran kopi rakyat, dari kebun petani dan Gapoktan sampai portal eksportir, dengan alur yang mengacu pada regulasi anti-deforestasi Uni Eropa (EUDR 2023/1115).

**[Lihat demo](https://nusatrace.vercel.app)**

![Dashboard eksportir NusaTrace](public/assets/aistudio/portal_eksportir_nusatrace_ringkasan_lot_4a338aab.png)

> **Catatan:** ini prototipe. Semua data petani, lot, status GIS, dan verifikasi adalah ilustrasi. Data hanya tersimpan di memori browser dan kembali ke awal saat halaman dimuat ulang.

## Fitur

**Tampilan mobile (Gapoktan)**
- Peta kebun dan pencatatan lahan petani
- Pencatatan mutu lot kopi, termasuk kadar air
- Label lot dengan ilustrasi kode QR (belum bisa dipindai)
- Simulasi antrean offline dan sinkronisasi

**Tampilan desktop (eksportir)**
- Ringkasan lot dan status kesiapan uji tuntas
- Peta sebaran kebun

**Ekspor data**
- GeoJSON berisi koordinat dan data lot
- Laporan verifikasi PDF

## Teknologi

React 19, TypeScript, Tailwind CSS 4, Vite, jsPDF

## Menjalankan di lokal

Proyek ini memakai [Bun](https://bun.sh) untuk memasang dependensi.

```bash
git clone https://github.com/Faridausss/NusaTrace.git
cd NusaTrace
bun install
bun run dev
```

Buka `http://localhost:3000`. Tidak perlu API key.

## Struktur

```text
src/
├── components/
│   ├── desktop/   # dashboard eksportir
│   └── mobile/    # layar untuk Gapoktan
├── data/          # data ilustrasi
├── utils/         # ekspor GeoJSON dan PDF
└── App.tsx
```
