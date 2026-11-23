# 📋 Zakirun Kur'an TV // Hesap, Profil ve Uygulama Ayarları Merkezi Geliştirme Planı

Bu belge, kullanıcının sisteme giriş yaptıktan sonra sağ üstteki profil menüsünden **"Hesap Yönetimi"** veya profil butonuna tıkladığında; tekrar giriş/kayıt formunu görmek yerine, **kapsamlı bir Hâfız Profil & Uygulama Ayarları Konsolu** ile karşılaşmasını sağlayacak mimari geliştirme planını sunar.

---

## 1. Mevcut Durum Analizi & Tespit Edilen Problem

![Mevcut Giriş Ekranı (Giriş Yapmış Kullanıcıya Tekrar Gösterilen Form)](/C:/Users/xd/.gemini/antigravity/brain/d34ffc37-7829-4feb-8523-7ab04f41079b/.user_uploaded/media_1792789013592_bd576ed0.png)

> [!WARNING] Kullanıcı Deneyimi Eksikliği
> Şu an kullanıcı Google veya E-Posta ile başarıyla oturum açmış olsa bile `/giris` sayfasına veya sağ üstteki *"Hesap Yönetimi"* seçeneğine tıkladığında, yukarıdaki ekran (boş e-posta/şifre ve giriş butonları) açılmaktadır. Zaten oturumu açık olan bir hâfızın bu formu tekrar görmesi kullanıcı deneyimini zedelemekte, profilini güncellemesini, ses/tilâvet tercihlerini yönetmesini veya şifresini değiştirmesini engellemektedir.

---

## 2. Çözüm: Çift Modlu Dinamik Hesap Konsolu Mimarisi

Sayfa (`giris.html` / `/hesap` / `/profil`), istemci açıldığında kullanıcının oturum durumunu (`zakirun_user` veya Supabase aktif oturumu) otomatik olarak kontrol edecek ve **iki farklı arayüz modundan birini** sunacaktır:

```mermaid
flowchart TD
    Start["Kullanıcı /giris veya /hesap Sayfasına Girer"] --> CheckAuth{"Kullanıcı Oturumu Açık mı?<br/>(localStorage / Supabase)"}
    CheckAuth -- "HAYIR (Misafir)" --> ViewGuest["A) Misafir Modu:<br/>Giriş Yap & Kayıt Ol & Google Butonu"]
    CheckAuth -- "EVET (Oturum Açık)" --> ViewSettings["B) Hâfız Konsolu Modu:<br/>Profilim, Uygulama Ayarları, Güvenlik, Hıfz Karnesi"]
    
    ViewSettings --> Tab1["👤 Profilim (İsim, Avatar, Seviye, ELO)"]
    ViewSettings --> Tab2["⚙️ Uygulama Ayarları (Kāri, Hat, Ses Düzeyi)"]
    ViewSettings --> Tab3["🔒 Güvenlik (Şifre Değiştirme, Bağlı Google)"]
    ViewSettings --> Tab4["📊 Hıfz İlerleme Özeti (Cüz/Sûre Karnesi)"]
    
    ViewSettings --> ActionSwitch["🔄 Başka Hesapla Giriş Yap<br/>(Misafir Moduna Geçiş Butonu)"]
    ViewSettings --> ActionLogout["🚪 Güvenli Çıkış Yap"]
```

---

## 3. Yeni Hesap & Ayarlar Merkezi: Arayüz ve Bileşen Mimarisi

Kullanıcı giriş yaptığında karşısına çıkacak modern, karanlık stüdyo temalı konsol 4 ana sekmeden oluşacaktır:

### 👤 Sekme 1: Profilim (Hâfız Kimliği & Bilgiler)
- **Canlı Avatar Galerisi:** Kullanıcının mevcut avatarı büyük ve altın çerçeveli olarak gösterilir. Tıklanarak 12 farklı şık hat/hâfız avatarı arasından seçim yapılabilir.
- **İsim & Unvan Düzenleme:** Görünen adını değiştirme ve kaydetme imkanı.
- **E-Posta Durumu:** Kayıtlı e-posta ve yanında yeşil renkli *"✅ Supabase ile Doğrulandı"* veya *"Google Hesabı"* rozeti.
- **Hâfızlık Derecesi Seçici:** 
  - *Mübtedî (Başlangıç)*
  - *Mutavassıt (Orta)*
  - *Âlî (İleri Seviye)*
  - *Hâfız-ı Kelâm (Mütkın)*
- **Derece & ELO Rozeti:** Mevcut ELO puanı (ör. 1450 ELO) ve yarışmalardaki güncel seviyesi.

### ⚙️ Sekme 2: Uygulama Ayarları (Kişiselleştirme & Tilâvet)
- **Varsayılan Muallim / Kāri Seçimi:**
  - *Mahmûd Halîl el-Husarî (Muallim - Varsayılan & Pedagojik)*
  - *Muhammed Sıddîk el-Minşâvî (Muallim)*
  - *Abdülbâsit Abdüssamed (Murattal)*
- **Kur'an Hattı / Font Seçimi:**
  - *Zakirun Uthmânî 2 (Orijinal Medine Mushafı Hattı - Önerilen)*
  - *Scheherazade New (Geleneksel Nesih)*
  - *Amiri (Klasik Hat)*
- **Ses & Efekt Kontrolleri:**
  - Ses Efektleri Açık/Kapalı düğmesi (Tıklama, başarı, uyarı sesleri).
  - Soru ve Âyet Ses Düzeyi (%0 - %100 slider).
  - *Otomatik Çalma:* "Hücreye veya âyete odaklanıldığında sesi otomatik başlat" seçeneği.

### 🔒 Sekme 3: Güvenlik & Oturum Tercihlerim
- **Şifre Güncelleme (Supabase Auth Entegre):**
  - Yeni Şifre ve Yeni Şifre Tekrarı alanları.
  - Supabase `supabase.auth.updateUser({ password: newPassword })` API'si ile tek tıkla şifre güncelleme.
- **Bağlı Hesaplar:**
  - Google Hesabı (`Google OAuth 2.0` - Bağlantı aktif / e-posta senkronize).
- **Oturum Yönetimi:**
  - Bu cihazdaki aktif oturum bilgisi.
  - "Tüm Cihazlardan Çıkış Yap" ve "Bu Cihazdan Güvenli Çıkış" butonları.

### 📊 Sekme 4: Hıfz Karnesi & Zayıf Âyetlerim (Özet Bakış)
- **Hızlı Durum Kartı:** 30 Cüz ve 114 Sûredeki genel ezber durumu.
- **Hatalı Cevaplarım Sayacı:** Sistemde biriken hatalı cevap sayısı ve tek tıkla *"Hatalı Cevaplarımı Temizle"* veya *"Hıfz Karnesine Git (`/karne`)"* bağlantıları.

---

## 4. Uygulama Yol Haritası (Fazlar)

```mermaid
flowchart LR
    Phase1["Faz 1:<br/>Durum Tespiti & Çift Mod Altyapısı"] --> Phase2["Faz 2:<br/>Profil & Ayarlar Sekmelerinin Tasarımı"]
    Phase2 --> Phase3["Faz 3:<br/>Supabase & Backend Senkronizasyonu"]
    Phase3 --> Phase4["Faz 4:<br/>Navbar, Route & Test Doğrulaması"]
```

### Faz 1: Oturum Durumu & Çift Mod Altyapısı
1. `giris.html` sayfasına dinamik mod anahtarı eklenir:
   - Eğer `localStorage.getItem('zakirun_user')` veya aktif Supabase session varsa: `#panel-guest-auth` gizlenir, `#panel-user-settings` gösterilir.
   - Eğer oturum yoksa: `#panel-guest-auth` gösterilir, `#panel-user-settings` gizlenir.
2. Konsolun içine "Başka Bir Hesapla Giriş Yap" butonu eklenir; tıklandığında kullanıcı çıkış yapmadan veya isteğe bağlı olarak misafir ekranına geçebilir.

### Faz 2: 4 Ana Sekmeli Modern Arayüzün Kodlanması
1. Sekmeli geçiş yapısı: `[Profilim]`, `[Uygulama Ayarları]`, `[Güvenlik]`, `[Hıfz Özeti]`.
2. Zakirun stüdyo estetiği (gece mavisi `#030712`, kehribar `#f59e0b`, zümrüt yeşili `#10b981`, yarı saydam cam efektleri).
3. Etkileşimli kontroller: Avatar seçim modalı, ses seviyesi kaydırıcısı, şifre göster/gizle butonları, Kāri seçim kutusu.

### Faz 3: Supabase & SQLite Senkronizasyon API'leri
1. **İsim & Hıfz Seviyesi Güncelleme:**
   - Supabase `updateUser({ data: { name, hifz_tier, avatar_url } })` tetiklenir.
   - Python backend'de `POST /api/auth/update-profile` rotasıyla `hafizlik_users` tablosu güncellenir.
2. **Uygulama Tercihlerinin Kalıcılığı:**
   - `localStorage.zakirun_settings` içine kāri tercihi, ses seviyesi ve font ayarları kaydedilir.
   - Bu ayarlar tüm oyunlarda (`oyun_sure_ezberleme`, `oyun_ayet_tamamlama`, `kuran_ogrenme_portali`) otomatik olarak okunur.
3. **Şifre Değiştirme:**
   - Supabase şifre güncelleme servisi güvenli token ile doğrudan işletilir.

### Faz 4: Rota Tanımları & Test Süiti
1. `server.py` içerisine alternatif sayfa rotaları eklenir:
   - `@app.get("/hesap")`, `@app.get("/profil")`, `@app.get("/ayarlar")` -> `giris.html` sayfasını sunar.
2. `index.html` üst sağ menüsündeki link `/hesap` olarak hedeflenir.
3. `test_gameshow_suite.py` test süitine bu yeni rotalar ve profil güncelleme API testleri eklenerek %100 başarı teyit edilir.

---

## 5. Doğrulama ve Kabul Kriterleri

- [ ] Giriş yapmış bir kullanıcı sağ üstten *"Hesap Yönetimi"* veya `/giris` bağlantısına tıkladığında doğrudan **Profil ve Ayarlar Konsolu** açılmalı.
- [ ] Profil sekmesinde isim, unvan, avatar ve ELO puanı anlık görüntülenmeli ve güncellenebilmeli.
- [ ] Uygulama Ayarları sekmesinde seçilen kāri ve font tercihleri oyunlar ve öğrenme portalı tarafından tanınmalı.
- [ ] Güvenlik sekmesinden şifre değiştirildiğinde Supabase tarafında başarıyla güncellenmeli.
- [ ] Çıkış Yap butonuna basıldığında oturum güvenle kapatılıp tekrar Misafir Giriş formuna dönmeli.
- [ ] 75+ testten oluşan otomasyon süiti %100 başarıyla geçmeli.

---

> [!TIP] Onay ve Başlama
> Bu planı onayladığınızda Faz 1'den itibaren kodlama adımlarına derhal başlayabiliriz. Plan üzerinde eklemek veya değiştirmek istediğiniz bir ayar/tercih alanı var mıdır?
