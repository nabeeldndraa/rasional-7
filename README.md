# RASIONAL 7.0

Prototype aplikasi rekomendasi pangan adaptif untuk rumah tangga.

## Teknologi

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Recharts
- React Hook Form
- Zod

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Akun demo

- Email: `demo@rasional.id`
- Password: `rasional7`

Autentikasi ini hanya untuk demonstrasi. Password demo sengaja ditampilkan
di halaman login dan tidak boleh diperlakukan sebagai autentikasi produksi.

## Variabel environment

Untuk deployment, dapat mengatur variable berikut di Vercel:

```text
DEMO_SESSION_SECRET=<secret-random-panjang>
```

Gunakan nilai random yang tidak dibagikan ke source code. Jika variable
belum dikonfigurasi, autentikasi demo menggunakan fallback khusus demo yang
stabil agar deployment tetap dapat dijalankan. Fallback ini bukan mekanisme
autentikasi produksi.

## Penyimpanan prototype

Data rumah tangga, rencana konsumsi, daftar belanja, riwayat rekomendasi,
dan hasil analisis disimpan pada `localStorage` browser.

Data tersebut:

- tidak tersinkronisasi antar perangkat;
- tidak disimpan ke server;
- dapat hilang jika data browser dibersihkan;
- tidak boleh digunakan sebagai penyimpanan data pribadi produksi.

## Pengujian

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Deployment Vercel

1. Pastikan repository Git sudah dibuat dan perubahan telah di-commit.
2. Import repository ke Vercel.
3. Gunakan framework preset `Next.js`.
4. Tambahkan `DEMO_SESSION_SECRET` pada Environment Variables.
5. Jalankan production build dari Vercel.
6. Uji URL publik untuk landing page, login, dashboard, refresh, dan logout.

Vercel akan menggunakan `npm run build` dan menghasilkan output Next.js
standar. Tidak diperlukan konfigurasi deployment khusus untuk prototype ini.
