# Smart Egg Incubator — Remote IoT Dashboard

Dashboard pemantauan dan kendali mesin penetas telur modern berbasis ESP32, EMQX Cloud (MQTT WebSocket), Supabase Cloud Database, dan Notifikasi Telegram Dua Arah.

---

## 🎨 Tampilan UI Baru (Ethereal Glassmorphism)

- **Desain Modern Glassmorphism**: Dilengkapi efek frosted glass (`backdrop-filter: blur(24px)`), rounded corners modern (`border-radius: 22px`), dan glowing borders.
- **Hero Radiant Card**: Terinspirasi dari dashboard modern dengan gradien mint-emerald berenergi tinggi, angka besar kontras tinggi, dan panel status adaptif.
- **Diagram & Grafik dengan Glass Effect**:
  - Garis kurva bercahaya (neon glow) dengan bayangan halus.
  - Gradien area tembus pandang yang memudar lembut di bawah kurva grafik.
  - Garis putus-putus target suhu dan kelembaban dengan badge nilai.
  - Tooltip interaktif bergaya frosted glass saat mouse/layar disentuh.
- **Jam Realtime WIB Akurat**: Memperbarui waktu setiap 1 detik (`HH:mm:ss WIB`) beserta hari dan tanggal lengkap (contoh: `Senin, 30 Nov 2026`).
- **Ikon Bersih & Minimalis**: Mengurangi penggunaan emoji berlebihan dengan menggantinya menggunakan ikon vektor SVG minimalis.
- **Dua Tema (Light & Dark)**:
  - Dark Mode: Nuansa obsidian & navy gelap elegan dengan pantulan cahaya frosted.
  - Light Mode: Nuansa frosted glass cerah, bersih, dan sejuk.
- **Tata Letak Mobile Responsif**: Navigasi bawah melayang kaca (floating frosted navbar), tombol sentuh lega, dan susunan kartu vertikal yang rapi tanpa overflow ke samping.

---

## 📢 Fitur Notifikasi & Kontrol Telegram Multi-User

Dashboard ini kini terhubung langsung dengan bot Telegram resmi:
- **Bot Username**: [`@tetastelor_bot`](https://t.me/tetastelor_bot)
- **Bot Token**: disimpan hanya di variabel `TELEGRAM_CONFIG.apiUrl` dalam `index.html` (sementara hardcoded sesuai permintaan). Jangan bagikan token ini ke publik.

### 1. Manajemen Multi-Penerima (Multi-User)
- Di menu **Settings** (Pengaturan), terdapat bagian **Notifikasi Telegram Multi-User**.
- Anda dapat mendaftarkan banyak Chat ID (misal: HP Anda, HP keluarga, grup peternak).
- Tersedia tombol **Deteksi Chat ID Otomatis** untuk mengambil Chat ID pengguna yang baru saja mengirim pesan ke bot tanpa perlu mencarinya secara manual.
- Data tersimpan permanen di Supabase pada tabel `telegram_subscribers` (disertai fallback cache lokal).
- Setiap Chat ID dapat diuji satu per satu atau dikirim pesan tes serentak.

### 2. Pemicu Notifikasi Otomatis
Sistem otomatis mengirim pesan peringatan ke seluruh subscriber aktif saat:
1. **ESP32 Offline / Listrik Padam**: Peringatan saat koneksi perangkat terputus.
2. **ESP32 Kembali Online**: Laporan saat perangkat menyala kembali, lengkap dengan total durasi mati listrik.
3. **Suhu Terlalu Panas (Overheat >= 39.5°C)**: Peringatan bahaya suhu tinggi agar boks segera dibuka sedikit.
4. **Sensor DHT22 Error**: Peringatan darurat saat pembacaan sensor gagal.
5. **Waktunya Geser Rak Telur**: Pengingat hitung mundur saat tiba jadwal menarik tali rak telur.

### 3. Kontrol Dua Arah via Chat Telegram
Subscriber yang terdaftar dapat langsung mengetikkan perintah di chat Telegram kepada bot:
- `/status` — Melihat kondisi suhu, kelembaban, dimmer, daya pemanas, hari inkubasi, dan hitung mundur rak.
- `/suhu 37.8` — Mengubah target suhu inkubator dari jarak jauh.
- `/hum 55` — Mengubah target kelembapan dari jarak jauh.
- `/geser` — Mencatat bahwa rak telur telah diputar/ditarik.
- `/alat on` atau `/alat off` — Menghidupkan atau mematikan lampu pemanas.
- `/help` — Melihat daftar seluruh perintah.

---

## 🗄️ Database Supabase

- **Publishable Key**: `sb_publishable_iYTm3C65XIvaBKs-o0bCHg_23HKNGDH`
- **Secret Key**: disimpan di `.env`, jangan dipakai di browser; dashboard hanya memakai publishable key.
- **Skema SQL**: [`supabase_schema.sql`](supabase_schema.sql) sesuai tabel nyata: `telemetry`, `events`, `outages`, `rack_state`, `device_status`, dan `telegram_subscribers`.
- **Catatan**: UI menyimpan "Catatan" penerima Telegram ke kolom `first_name` karena tabel `telegram_subscribers` tidak punya kolom `catatan`.

## Menjalankan

Buka `index.html` lewat server statis, misalnya:

```powershell
cd D:\Download\egg-incubator-ui
python -m http.server 8137
```

Lalu buka `http://localhost:8137/index.html`. Saat pertama kali dimuat, masukkan password EMQX Cloud `web_dashboard` lewat tombol kunci di kanan atas; kredensial disimpan lokal di browser.
