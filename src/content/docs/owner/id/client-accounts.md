---
title: Akun klien
description: Perbaiki nama atau email klien, kirim reset password, dan keluarkan seseorang dari semua perangkat, sebagai pemilik platform.
order: 5
updated: 2026-12-08
---

Orang yang bergabung ke portal klien tampil di **Pengguna portal** pada halaman klien (**Klien**, lalu pilih kliennya). Setiap owner atau admin bisa mencabut akses seseorang di sana. Pemilik platform bisa juga mengurus akun itu sendiri.

![Seorang pengguna portal dengan tombol Ubah akun, Kirim reset password, Keluarkan dari semua perangkat, dan Cabut akses](/api/docs/assets/owner/accounts-01-portal-users.webp)

## Yang bisa dilakukan pemilik platform

Untuk setiap pengguna portal:

- **Ubah akun**: ganti nama atau email. Email disimpan apa adanya, jadi periksa dua kali. Mengganti email membuat orang itu keluar di semua perangkat, dan email yang sudah dipakai akun lain ditolak.
- **Kirim reset password**: mengirim tautan reset yang sama seperti "Lupa password" ke email orang itu, dalam bahasa yang terakhir ia pakai. Anda tidak pernah melihat atau menentukan password-nya.
- **Keluarkan dari semua perangkat**: mengakhiri semua sesi orang itu di semua perangkat. Pakai ini saat ponsel hilang.

Semuanya tercatat di log audit. Log hanya mencatat jenis perubahannya, tidak pernah email atau password. Orang yang bukan pemilik platform tidak melihat tombol-tombol ini, dan server menolak panggilannya meskipun dikirim manual.

## Perlu diketahui

- Aksi ini hanya menjangkau pengguna portal dari klien di organisasi Anda sendiri.
- Jika email reset tidak sampai, layanan email belum diatur di produksi: lihat catatan instalasi untuk `RESEND_API_KEY` dan `EMAIL_FROM`.
- **Cabut akses** tetap seperti semula: orang itu tetap punya akun, tetapi tidak lagi melihat proyek klien.
