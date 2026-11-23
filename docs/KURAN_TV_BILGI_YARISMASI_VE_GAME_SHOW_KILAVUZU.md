# 👑 ZAKİRUN HÂFIZLIK YARIŞMALARI // CANLI STÜDYO & CHALLENGE ARENASI

> **"Kelimeleri, Âyetleri ve Sûreleri Eğlenceli, Rekabetçi ve Teşvik Edici Bir Formatla Öğrenme Çağı!"**  
> Bu sistemde **asla para ödülü (`₺`, `TL`, nakit)**, **dini amelleri matematikleştiren sistemler (hasenat/sevap)** veya **dini makam/derecelendirmeler (icazet, mertebe vb.)** yer almaz.  
> Tüm yarışma modları pedagojik ve teşvik edici **maksimum 100 "Motivasyon Puanı"** esasına dayanır.

---

## ⚡ 1. Anasayfa Canlı HUD ve İstatistik Paneli

Modern HQ Trivia, Chess.com Live Arena ve Twitch Studio estetiğinde tasarlanan tepe gösterge barı:

- 🟢 **CANLI STÜDYO ROZETİ**: Kesintisiz stüdyo yayını nabzı.
- ⚡ **Yarışmacılar**: Anlık sahnede olan ve podyumlarda yarışan aktif yarışmacı sayısı (`24 kişi sahnede`).
- 👁️ **Canlı İzleyiciler**: Odalardaki canlı tribün seyirci sayısı (`318 kişi tribünde`).
- 🎮 **Yarışma Modelleri**: Sistemde bulunan **4 Ana Yarışma Modeli** (Tek tıkla açılan model vitrini).
- 🏟️ **Canlı Odalar**: Yayında olan aktif oda sayısı (`4+ Oda`).
- 🏆 **Hâfızlık Ligi**: Genel sıralamayı ve son tamamlanan maç geçmişini açan liderlik tablosu butonu.
- ➕ **Canlı Oda Oluştur Butonu**: Anında yeni oda açma kısayolu.

---

## 🎮 2. Dört (4) Ana Yarışma Modeli

1. **👑 Model 1: Kim Hâfız Olmak İster? (Milyoner Formatı)**:
   - 11 basamaklı merdiven (5, 10, 15, **25 [1. Baraj]**, 35, 50, **65 [2. Baraj]**, 75, 85, 95, **100 [Zirve]**).
   - 🎧 **Kāri Seçimi**: Mahmoud Khalil Al-Husary Muallim (Hâfızlık eğitimi için özel pausalı tilâvet), Mishary Alafasy, Muhammad Siddiq Al-Minshawi, AbdulBaset AbdulSamad.
   - 📖 **Dinamik Sûre Havuzu**: Standart (1..114), 30. Cüz (Amme), İlk 10 Sûre (Fâtiha..Tevbe), Faziletli Sûreler (Yâsîn, Mülk, Rahmân, Vâkıa).
   - 4 Hayat Kurtaran Joker: `%50`, `Kâriye Danış (Quran.com Audio)`, `Meâl İpucu`, `Süreyi Dondur`.
   - *"Son Kararın mı?"* sarı kilit onayı ve *"Çekil & Puanı Al"* garantisi.
2. **🔤 Model 2: Kelime Oyunu // Harf Alayım! (Ali İhsan Varol Formatı)**:
   - 5 Tur × 20 Puan = Maksimum 100 Motivasyon Puanı.
   - Harf talep edildikçe puan eksilmesi; Boşluk tuşu / Buzzer ile süreyi durdurup 10 saniyede kelimeyi çözme.
3. **⚡ Model 3: 4 Kişilik Canlı Stüdyo Arenası (Kahoot & Buzzer Düellosu)**:
   - 10 Soru × 10 Puan = Maksimum 100 Motivasyon Puanı.
   - Klavyeden `1`, `2`, `3`, `4` veya ekran butonlarıyla ilk basanın puanı kaptığı çok oyunculu düello.
4. **🏟️ Model 4: Özel Challenge Odaları & İzleyici Arenası (Çok Oyunculu Lobi)**:
   - Kullanıcıların kendi odalarını oluşturabildiği, izleyici olarak maçları takip edebildiği ve ayrılan oyuncuların yerine sahneye çıkabildiği canlı challenge ligi.

---

## 🏆 3. Kalıcı SQLite Liderlik Tablosu & Maç Geçmişi

Tüm tamamlanan maçlar `kuran_master_fihrist_v2.db` içerisindeki tablolara otomatik kaydedilir:

- **`hafizlik_leaderboard`**:
  - `player_name` (UNIQUE)
  - `total_points` (Kümülatif motivasyon puanı)
  - `highest_score` (Tek maçta ulaşılan zirve skor, maks 100)
  - `matches_played` (Toplam katıldığı maç sayısı)
  - `last_active` (Son aktiflik zaman damgası)
- **`hafizlik_matches`**:
  - `room_name`, `mode`, `surah_pool`, `winner_name`, `winner_score`, `total_rounds`, `created_at`
- **Liderlik Tablosu Arayüzü**:
  - 🥇 1., 🥈 2., 🥉 3. madalyaları
  - Son tamamlanan maçların anlık skor dökümü

---

## 👁️ 4. Canlı İzleyici Modu & Yarışmacı Koltuğu Devralma (Hot-Swap)

1. **Tribün Deneyimi**:
   - `zakirun.com.woff2` ve `quran_uthmani2` ile render edilen canlı soru panosu.
   - Yüzen reaksiyon baloncukları (❤️ Sevgi, 👏 Tebrik, 💡 Maşaallah, 🌟 Harika, 🔥 Heyecan).
   - Seyirci tahmin anketi ile seyirci yüzdeleri (%62 A, %18 B...).
2. **Koltuk Boşalması & Yedek Devralma**:
   - Bir yarışmacı ayrıldığında veya bağlantısı koptuğunda izleyici ekranında bildirim çıkar.
   - `asyncio.Lock()` korumalı `/api/gameshow/rooms/{room_id}/takeover-seat` çağrısıyla koltuk izleyiciye devredilir.
   - Eşzamanlı yarış koşulları önlenmiştir.

---

## ✨ 5. Sıfır Tarayıcı Uyarısı: Özel Stüdyo Bildirim & Modalları

Modern glassmorphism stüdyo tasarım dili:
- **`showStudioToast(message, type)`**: Ekranı kilitlemeyen, sağ üstte zarifçe belirip kaybolan bildirimler.
- **`showStudioAlert({ title, message, icon, onConfirm })`**: Zarif, tematik ikonlu bilgi ve tebrik modalları.
- **`showStudioPrompt({ title, subtitle, defaultValue, onConfirm })`**: Yarışmacı ismi girişi için estetik modal arayüzü.

---

## 📖 6. Hat & Font Mimarisi: `quran_uthmani2` & `zakirun.com.woff2`

- **Veritabanı Sütunu**: Tüm âyet ve kelime metinleri istisnasız `quran_uthmani2` satırından çekilir. Durak işaretleri (`ۙ`, `ؕ`, `ۛ`, vb.) distractor ve maskeleme algoritmasından otomatik filtrelenir.
- **Yerel Font**: `zakirun.com.woff2` fontu FastAPI üzerinden doğrudan sunulur.
- **Puan Tavanı**: Bütün modlarda maksimum **100 Motivasyon Puanı** standardı tavizsiz korunur.

---

## 🌐 7. Canlı Doğrulama ve Bağlantılar

- **Yarışma Stüdyosu**: [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
- **Hâfızlık Liderlik Tablosu API**: [http://127.0.0.1:8000/api/gameshow/leaderboard](http://127.0.0.1:8000/api/gameshow/leaderboard)
- **Son Maçlar Geçmişi API**: [http://127.0.0.1:8000/api/gameshow/matches/recent](http://127.0.0.1:8000/api/gameshow/matches/recent)
- **Dinamik Soru Merdiveni API**: [http://127.0.0.1:8000/api/gameshow/ladder?surah_group=juz30&reciter_id=12](http://127.0.0.1:8000/api/gameshow/ladder?surah_group=juz30&reciter_id=12)
- **Canlı İstatistik API**: [http://127.0.0.1:8000/api/gameshow/live-stats](http://127.0.0.1:8000/api/gameshow/live-stats)
