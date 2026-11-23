# Kur'an TV 2026: Nihai Kur'an Bütünlüğü ve Matematiksel Doğrulama Raporu

**Veritabanı Dosyası:** `kuran_master_fihrist_v2.db`  
**Bütünlük Durumu:** `PRAGMA integrity_check = ok`  
**Kritik Hata Sayısı:** **0 (Sıfır Hata)**  
**Toplam Satır Hacmi:** ~4.7 Milyon Satır (Mealler, Tefsirler, Nahiv, 15 Satır Mizanpaj)  
**Arapça Hat / Kıraat Sayısı:** **15 Farklı Hat (Verş ve Kālûn Dahil)**

---

## 📜 1. Kur'an-ı Kerim İlimleri ve Taksonomik Denetim

| Taksonomik Katman | Beklenen İslami / İlmi Standart | Veritabanında Gerçekleşen | Doğrulama Durumu |
| :--- | :---: | :---: | :---: |
| **Toplam Sure** | 114 Sure | **114 Sure (Eksiksiz 1..114)** | ✅ %100 Kusursuz |
| **Toplam Ayet Sayısı** | 6.236 Ayet (Kûfe Mushaf Ekolü) | **6.236 Ayet** | ✅ %100 Kusursuz |
| **Ayet Numaralandırması** | Her surede 1..N atlamasız/boşluksuz | **0 Atlama, 0 Tekrar** | ✅ %100 Kusursuz |
| **Sure İniş Sıralaması** | 1 (Alak) ile 114 (Nas) arası benzersiz | **1..114 Kesintisiz** | ✅ %100 Kusursuz |
| **Sure Mekanları** | 86 Mekkî, 28 Medenî | **86 Mekke, 28 Medine** | ✅ %100 Kusursuz |
| **Besmele İstisnası** | Yalnızca 9. Sure (Tevbe) besmelesiz | **Tevbe: `bismillah_pre = 0`, Diğer 113: `1`** | ✅ %100 Kusursuz |
| **Tilavet Secdeleri** | 14 İttifak/Hanefî + 1 Şâfiî/Hanbelî/Mâlikî | **15 Secde Ayeti Eksiksiz İşaretli** | ✅ %100 Kusursuz |
| **Cüz Taksonomisi** | 30 Cüz | **30 Cüz (Sınır Uyuşmazlığı: 0)** | ✅ %100 Kusursuz |
| **Hizb Taksonomisi** | 60 Hizb ($30 \times 2$) | **60 Hizb** | ✅ %100 Kusursuz |
| **Rub' (Çeyrek Cüz)** | 240 Rub' ($60 \times 4$) | **240 Rub'** | ✅ %100 Kusursuz |
| **Manzil Taksonomisi** | 7 Manzil (Haftalık Hatim Bölümleri) | **7 Manzil** | ✅ %100 Kusursuz |
| **Rükû Taksonomisi** | 558 Rükû | **558 Rükû** | ✅ %100 Kusursuz |
| **Mushaf Sayfa Sayısı** | 604 Sayfa (Medine Mushafı) | **604 Sayfa (Sınır Uyuşmazlığı: 0)** | ✅ %100 Kusursuz |

---

## 🔤 2. 15 Arapça Hat ve Metin Bütünlüğü (`ayahs`)

6.236 ayetin her biri için aşağıdaki **15 geleneksel hat ve kıraat rivayeti** taranmıştır. Tek bir satırda bile `NULL`, boş string veya bozuk UTF-8 karakteri yoktur:

1. `quran_uthmani`: Medine Mushafı Resm-i Osmânî hattı.
2. `quran_tajweed`: Renkli/kurallı tecvid kodlu metin.
3. `quran_imlaei`: Modern Arapça imla kurallı metin.
4. `quran_imlaei_simple`: İmla kurallı sadeleştirilmiş metin.
5. `quran_simple`: Standart harekesiz/sade metin.
6. `quran_simple_clean`: Arama motorları için özel temizlenmiş sade metin.
7. `quran_indopak`: Hint-Pakistan alt kıtası Nastaliq hattı.
8. `quran_indonesia`: Güneydoğu Asya / Endonezya Mushaf hattı.
9. `quran_uthmani2`: Alternatif Uthmani varyantı.
10. `quran_uthmani_min`: Minimal Uthmani işaretli metin.
11. `quran_simple_min`: Minimal imla metni.
12. `quran_simple_plain`: Saf yalın metin.
13. `quran_diyanet`: Türkiye Diyanet İşleri Başkanlığı Mushaf hattı.
14. `quran_warsh`: Nâfi Kıraati Verş Rivayeti (Kuzey Afrika resmi Mushafı).
15. **`quran_qalun`**: **Nâfi Kıraati Kālûn Rivayeti (Libya ve Tunus resmi Mushafı)**.

---

## 🔬 3. Kelime Tahlili ve Morfoloji Bütünlüğü (`words` & `word_segments_detail`)

* **Toplam Kelime:** 77.429
* **Kelime Numaralandırması:** Her ayette `word_id` 1'den başlar ve atlamasız olarak $N$'e kadar devam eder (0 atlama).
* **Biçim Standardı:** 9 haneli `kelime_id` formatı (`{surah_id:03d}{ayah_id:03d}{word_id:03d}`) 77.429 kelimenin tamamında %100 kusursuzdur.
* **Yabancı Anahtar Bütünlüğü:**
  * Kök sözlüğü (`roots`): **0 yetim kayıt**
  * Lemma sözlüğü (`lemmas`): **0 yetim kayıt**
  * Fiil çekim sözlüğü (`verbs_dictionary`): **0 yetim kayıt**
* **Alt Parçalar (`word_segments_detail`):** 128.219 morfolojik segmentin tamamı `words` tablosundaki gerçek kelimelere bağlıdır.
* **Metrik Uyumu:** `words.segment_count` alanı alt tablodaki fiziksel parça sayıları ile %100 senkronizedir.

---

## 📖 4. Dünya Mealleri ve Tefsir Bütünlüğü

* **Mealler (`translations`):**
  * Toplam Satır: **4.470.932**
  * Edisyon Sayısı: **717 Edisyon**
  * Dünya Dili: **184 Dil (72 standart ISO-639-1 kodu)**
  * Metin Yönü: **141 RTL (Sağdan Sola) Edisyon**, 576 LTR Edisyon
  * Bozuk Karakter (`\ufffd`): **0 (Tamamı temizlendi)**
  * Mükerrer Ayet: **0**
  * Yetim Metadata: **0**
* **Tefsirler (`tafsirs`):**
  * Toplam Satır: **113.835**
  * Edisyon Sayısı: **25 Tefsir (Taberi, İbn Kesir, Celaleyn, Kurtubi, Elmalılı vb.)**
  * Kapsam Tipleri: `full_verse` (6), `selected_verse` (18), `surah_level` (1)
  * Mükerrer Ayet: **0**
  * Yetim Metadata: **0**

---

## 🗺️ 5. Coğrafi Atlas, Nüzul Sebepleri ve Medine Mizanpajı

* **Coğrafi Kuran Atlası (`quran_places` & `quran_place_ayahs`):**
  * 32 kutsal mekanın koordinatları matematiğe uygundur ($-90 \le \text{enlem} \le 90, -180 \le \text{boylam} \le 180$).
  * 109 ayet bağlantısında **0 yetim kayıt**.
* **Nüzul Sebepleri (`asbab_al_nuzul`):**
  * 430 nüzul kaydının 430'u da ayetlerle doğrudan ilişkilidir (0 yetim kayıt).
* **15 Satırlı Medine Mushaf Mizanpajı (`mushaf_layout_15lines`):**
  * 604 sayfanın 604'ü de mevcuttur.
  * Tüm kelime aralıkları 1-tabanlıdır (`word_start >= 1` ve `word_start <= word_end`).

---

## ⚡ 6. Arama ve Eşzamanlama Motoru (FTS5 & Triggers)

* `fts_translations`: 4.47M satır (External Content Table - 1.08 GB tasarruflu, arama süresi: ~3 ms).
* `fts_tafsirs`: 113.8K satır (External Content Table, arama süresi: ~34 ms).
* `fts_ayahs`: 6.2K ayet (Harekesiz ve Uthmani metin, arama süresi: 1 ms).
* **9 Aktif Trigger:** Veritabanına gelecekte yapılacak her türlü ekleme, güncelleme ve silme işlemi FTS indekslerini otomatik senkronize eder.
