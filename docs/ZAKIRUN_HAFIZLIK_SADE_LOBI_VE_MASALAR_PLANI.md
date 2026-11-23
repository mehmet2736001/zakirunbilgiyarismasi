# 🎮 ZAKİRUN HÂFIZLIK YARIŞMALARI // SADELEŞTİRME & MOBİL OYUN LOBİSİ PLANI

## 📌 Amaç ve Vizyon
Mevcut kalabalık ve karmaşık sayfa yapısını temizleyerek, popüler mobil oyunlardaki (8 Ball Pool masaları, Clash Royale arena seçimi, Chess.com lobi sadeliği) gibi son derece **şık, sade, modern ve sezgisel** bir oyun merkezine (Game Hub) dönüştürmek.

---

## 🏗️ Mimari ve Tasarım Bileşenleri

### 1. En Üst Sekmeler (Top Clean Navigation Tabs)
- Minimalist, cam efektli (glassmorphism) üst bar.
- Sekmeler:
  - 🏠 **Lobi & Masalar** (Varsayılan anasayfa)
  - 👑 **Kim Hâfız Olmak İster?** (11 Basamaklı Merdiven)
  - 🔤 **Kelime Oyunu** (Harf Alayım!)
  - ⚡ **Canlı Buzzer** (4 Kişilik Stüdyo Arenası)
  - 🏟️ **Canlı Odalar & Tribün** (İzleyici ve Yedek Devralma)
  - 🏆 **Hâfızlık Ligi** (Genel Sıralama & Maç Geçmişi)
- Sağ tarafta sade oyuncu motivasyon rozeti (`⚡ 100 Maks Puan`) ve ses anahtarı (`🔊`).

---

### 2. Yatay Kayan Masalar (Horizontal Arena / Table Slider - 8 Ball Pool Tarzı)
Mobil bilardo ve casual oyunlardaki masa/arena mantığı:
Yatayda akıcı kayan (`overflow-x-auto snap-x`), büyük, estetik kartlar:

1. 🟢 **Yeşil Vaha Masası (5 - 25 Puan)**
   - *Seviye*: Başlangıç & Isınma
   - *Sûre Havuzu*: Fil - Nâs (Kısa Sûreler)
   - *Hedef*: 25 Motivasyon Puanı (1. Baraj)
   - *Canlı Durum*: 🟢 142 Hâfız Masada
   - *Buton*: 🎮 Masaya Otur (Oyna)

2. 🔵 **Mavi Nil Masası (25 - 50 Puan)**
   - *Seviye*: Orta Seviye Hâfızlık
   - *Sûre Havuzu*: 30. Cüz Amme (Nebe - Hümeyze)
   - *Hedef*: 50 Motivasyon Puanı
   - *Canlı Durum*: 🔵 98 Hâfız Masada
   - *Buton*: 🎮 Masaya Otur (Oyna)

3. 🟣 **Mor Firdevs Masası (50 - 75 Puan)**
   - *Seviye*: İleri Hâfızlık
   - *Sûre Havuzu*: Yâsîn, Mülk, Rahmân, Vâkıa
   - *Hedef*: 75 Motivasyon Puanı (2. Baraj)
   - *Canlı Durum*: 🟣 64 Hâfız Masada
   - *Buton*: 🎮 Masaya Otur (Oyna)

4. 👑 **Zirve Altın Podyum (75 - 100 Puan)**
   - *Seviye*: Usta Hâfızlık Zirvesi
   - *Sûre Havuzu*: Bakara, Âl-i İmrân & Tüm Kur'an
   - *Hedef*: 👑 100 Motivasyon Puanı (Tam Puan)
   - *Canlı Durum*: 👑 28 Hâfız Zirvede
   - *Buton*: 👑 Zirveye Çık

5. 🔤 **Kelime Oyunu Masası (Harf Alayım!)**
   - *Format*: 5 Tur × 20 Puan
   - *Sûre Havuzu*: Kur'an-ı Kerim Kelime Hazinesi
   - *Canlı Durum*: 🔤 85 Hâfız Çözüyor
   - *Buton*: 🔤 Harf Almaya Başla

6. ⚡ **4 Kişilik Canlı Buzzer Düellosu**
   - *Format*: 10 Soru Hızlı Buton Yarışı
   - *Canlı Durum*: ⚡ 41 Canlı Podyum
   - *Buton*: ⚡ Düelloya Gir

---

### 3. Turnuvalar & Canlı Etkinlikler Paneli (Masaların Hemen Altında)
- 🏆 **Haftalık 30. Cüz Şampiyonası**: Canlı Eleme Turnuvası (Geri Sayım & Katıl)
- ⚡ **Günün Hızlı Buzzer Kupası**: 4 Kişilik Canlı Turnuva
- 🔤 **Günün Âyet Kelimesi Challenge'ı**: Tekil rekor denemesi
- 🏟️ **Aktif Canlı Odalar Listesi**: Doğrudan tribüne gir veya kendi odanı aç (`+`)

---

### 4. Minimalist Stüdyo Oyun Ekranları
- Masa veya turnuvaya tıklandığında ekran sade bir sahneye dönüşür:
  - Üstte "🏠 Lobiye Dön" düğmesi.
  - Sadece soru, kâri dinleme, şık şıklar ve sayaç.
  - Göz yoran devasa paneller ve gereksiz metinler gizlenir.

---

## 🎯 Uygulama Adımları
1. **Lobi Arayüzünün Tasarlanması**:
   - `kuran_tv_bilgi_yarismasi.html` içine `#mode-lobby` bölümü eklenir ve varsayılan başlangıç modu yapılır.
   - Üst navbar yeniden tasarlanarak sekmeler (Lobi, Milyoner, Kelime Oyunu, Buzzer, Odalar, Liderlik) netleştirilir.
2. **Yatay Masa Kartlarının (Horizontal Slider) İnşası**:
   - 8 Ball Pool / Mobil arena kartları stili CSS ve HTML entegrasyonu.
   - Her kart tıklandığında ilgili sûre havuzu ve kâri ayarlanıp anında o mod başlatılır.
3. **Turnuvalar & Etkinlikler Bölümünün İnşası**:
   - Masaların hemen altına modern turnuva kartları ve oda oluşturma aksiyonu eklenir.
4. **Oyun Ekranlarının Sadeliğe Kavuşturulması**:
   - Mode 1, 2, 3 sahnelerindeki kalabalık banner'lar sadeleştirilir, "🏠 Lobiye Dön" barı eklenir.
5. **Canlı Doğrulama ve Test**:
   - Tarayıcıda test edilir ve akıcılık onaylanır.
