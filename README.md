# NEXUS AI — Next.js + Firebase

Tidak ada fitur admin, dashboard admin, atau akun admin. Semua pengguna memakai pendaftaran/login biasa.

## File kode
- `src/app/page.js` — halaman UI (HTML ditulis sebagai JSX) + JavaScript browser.
- `src/app/globals.css` — seluruh CSS.
- `src/app/layout.js` — kerangka HTML dokumen.
- `src/app/api/chat/route.js` — backend API chat yang berjalan di server Vercel.
- `src/lib/firebase.js` — inisialisasi Firebase client.
- `src/lib/ai-providers.js` — daftar lima endpoint AI yang diberikan.
- `src/lib/firebase-admin.js` — verifikasi token Firebase di server. Ini library backend untuk keamanan, BUKAN fitur/admin dashboard atau akun admin.
- `firestore.rules` dan `storage.rules` — aturan keamanan Firebase.

## Firebase yang sudah diisi
File `.env.example` sudah berisi Firebase Web App config yang kamu kirim. Salin isinya menjadi `.env.local` untuk tes lokal, dan masukkan nilai yang sama ke Environment Variables Vercel.

Firebase Web API key memang digunakan di browser. Keamanan data harus dijaga dengan Authentication dan Security Rules, bukan dengan menyembunyikan API key tersebut.

Untuk server-side token verification, isi `FIREBASE_CLIENT_EMAIL` dan `FIREBASE_PRIVATE_KEY` dari Firebase service account di environment Vercel. Jangan commit private key ke GitHub dan jangan beri awalan `NEXT_PUBLIC_`.

## Setup Firebase
1. Authentication → Sign-in method: aktifkan Email/Password dan Google.
2. Firestore Database: buat database.
3. Storage: mulai/aktifkan bucket.
4. Publish isi `firestore.rules` ke Firestore Rules dan `storage.rules` ke Storage Rules.
5. Authentication → Settings → Authorized domains: tambahkan domain Vercel.

## Setup/deploy
1. Ekstrak ZIP dan upload folder ke GitHub.
2. Import repository di Vercel.
3. Tambahkan semua Environment Variables dari `.env.example`.
4. Tambahkan service-account values untuk dua variabel server-only.
5. Deploy.

## Batasan yang perlu diketahui
- Endpoint AI belum diuji langsung. Jika bentuk JSON respons berbeda, sesuaikan fungsi `extract()` di `src/app/api/chat/route.js`.
- Endpoint yang diberikan adalah endpoint teks. Upload file dapat disimpan di Firebase Storage, tetapi analisis gambar belum aktif karena belum ada dokumentasi format vision/image dari API tersebut.
- Jumlah token aktual tidak bisa ditampilkan sampai provider mengirim metadata pemakaian token.
- Pemilihan jawaban terbaik masih heuristik sederhana, bukan penilaian model AI kedua.
- Starter ini mewajibkan login; jatah tamu satu kali belum dibuat.
- Provider dipanggil berurutan dengan jeda 900 ms dan timeout 12 detik untuk mengurangi spam. Tetap perlu rate limit tambahan sebelum dipakai publik.
