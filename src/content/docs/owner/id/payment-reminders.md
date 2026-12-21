---
title: Pengingat pembayaran dan tanda tangan
description: Atur kapan Saqina mengingatkan Anda dan klien tentang invoice yang belum dibayar, perjanjian yang menunggu tanda tangan, dan perpanjangan pemeliharaan.
order: 3
updated: 2026-12-08
---

Pengingat berjalan sekali sehari dan tidak butuh tindakan setelah aturannya diatur. Buka **Pengingat** di dashboard.

![Aturan pengingat dikelompokkan per jenis, masing-masing dengan sakelar aktif dan mati](/api/docs/assets/owner/reminders-01-rules.webp)

## Aturan

Setiap aturan menyebut berapa hari sebelum atau sesudah suatu tanggal ia berjalan dan siapa penerimanya.

- Invoice jatuh tempo: sebelum tanggal jatuh tempo, misalnya 7 dan 3 hari sebelumnya dan pada harinya.
- Invoice lewat jatuh tempo: sesudah tanggal jatuh tempo, misalnya 1 dan 7 hari sesudahnya.
- Perjanjian menunggu tanda tangan: setelah tim menyetujui perjanjian yang dibagikan dan klien belum menandatangani, misalnya 3 dan 7 hari sesudahnya.
- Perpanjangan pemeliharaan: sebelum paket pemeliharaan berakhir.

```mermaid
flowchart LR
  A[Tugas harian] --> B{Aturan cocok?}
  B -- tidak --> C[Tidak ada yang dikirim]
  B -- ya --> D[Notifikasi di Saqina]
  D --> E[Email, jika penyedia email aktif]
```

Setiap aturan dikirim ke tim, klien, atau keduanya. Klien hanya menerima pengingat selama portal terbuka untuk proyek itu. Matikan aturan untuk menghentikannya. Jika tugas harian sempat mati seminggu, yang terkirim adalah aturan terakhir yang berlaku, bukan satu pesan per hari yang terlewat. Pengingat yang sama tidak pernah dikirim dua kali untuk item yang sama.

## Ke mana pengingat sampai

Setiap pengingat muncul di notifikasi. Email pengingat invoice berbunyi "Anda memiliki tagihan berjalan ... untuk project ... yang telah melewati jatuh tempo", lalu menampilkan nomor invoice, tagihan, project, tanggal jatuh tempo, keterlambatan dalam hari, dan sisa tagihan, dengan tombol ke invoice. Tim menerima fakta yang sama dengan kalimat yang ditujukan tentang klien. Pengingat juga dikirim lewat email jika penyedia email sudah diatur. WhatsApp tidak dikirim oleh Saqina. Lihat "Ingatkan satu klien sekarang" di bawah untuk tautan WhatsApp.

## Jalankan sekarang

Tekan **Jalankan sekarang** untuk menjalankan tugas yang sama bagi organisasi Anda saat itu juga. Hasilnya menyebut berapa pengingat terkirim dan berapa yang sudah pernah dikirim.


## Ingatkan satu klien sekarang

Di halaman penagihan, invoice yang masih terbuka punya tombol **Ingatkan klien**. Perjanjian yang sudah disetujui, dibagikan, dan menunggu tanda tangan klien punya tombol **Ingatkan klien untuk menandatangani** di bawah langkah tanda tangan. Masing-masing langsung mengirim satu pengingat ke pengguna portal klien dan menampilkan "Pengingat terkirim ke klien." Menekannya lagi pada hari yang sama untuk item yang sama ditolak dengan pesan, jadi klien tidak diganggu dua kali sehari.

## Pengingat pada invoice

Setiap invoice yang masih terbuka di **Penagihan** punya kolom **Pengingat** dengan tiga kontrol:

- **Aktifkan pengingat** atau **Pengingat aktif**: menyalakan atau mematikan aturan harian untuk invoice itu saja. Invoice baru mulai dengan pengingat aktif. Matikan untuk invoice yang boleh dibayar terlambat oleh klien.
- **Kirim pengingat (email)**: mengirim pengingat lewat email sekarang, seperti dijelaskan di atas. Setelah sebuah invoice pernah diingatkan, muncul tulisan kecil "Terkirim 1×" di samping tombol, dan menekannya lagi lebih dulu menampilkan "Kirim ulang reminder ini?" beserta pengiriman keberapa itu (ke-2, ke-3, dan seterusnya). Konfirmasi untuk mengirim. Invoice yang sama tetap hanya menerima satu pengingat per hari.
- **WhatsApp**: membuka WhatsApp dengan pesan yang sudah tertulis, lewat tautan `wa.me`. Anda menekan kirim sendiri, jadi tidak ada yang keluar dari Saqina dan tidak ada yang disimpan. Nomor diambil dari data klien dan dibaca dalam bentuk `0812...`, `+62 812...`, dan `62812...`. Tanpa nomor yang bisa dipakai, invoice menampilkan "Tidak ada nomor WhatsApp".
