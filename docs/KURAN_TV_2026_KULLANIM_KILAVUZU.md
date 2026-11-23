# 🚀 Kur'an TV 2026 Veritabanı Entegrasyon ve Geliştirici Kılavuzu (Nihai Üretim Sürümü)

> [!IMPORTANT]
> **Belge Amacı:** Bu kılavuz, **Kur'an TV 2026** platformunun (Web, Smart TV, Mobil) yazılım ekibi ve yapay zekâ geliştirme asistanları için hazırlanmıştır. 
> Projenin ana veri deposu olan **`kuran_master_fihrist_v2.db`** (~2.99 GB, 21 temel tablo, 7 hazır görünüm, 3 FTS5 sanal arama tablosu, 9 tetikleyici ve ~4.7 milyon satır) veritabanından **mikrosaniyeler içinde** veri çekme, 15 satırlı Mushaf mizanpajı, 15 Arapça hat (Verş ve Kālûn dahil), harita/atlas gösterimi, Esbâb-ı Nüzûl ve küresel çok dilli arama algoritmalarını açıklar.

---

## 1. Genel Mimari ve Veritabanı Künyesi

* **Veritabanı Dosyası:** `kuran_master_fihrist_v2.db`
* **Format:** SQLite 3 (UTF-8, WAL Modu aktif)
* **Toplam Tablo Sayısı:** 21 Temel Tablo + 7 Hazır Görünüm (`VIEW`) + 3 FTS5 Arama Tablosu
* **Toplam Kayıt Sayısı:** ~4.7 Milyon satır (4.47M Meal, 113.8K Tefsir, 77.4K Kelime Tahlili, 15 Satır Mizanpaj)
* **İndeks Sayısı:** 29 adet özel B-Tree indeksi (Kompozit ve örtücü indeksler dahil)
* **Tetikleyiciler (Triggers):** 9 adet aktif trigger (FTS5 otomatik eşzamanlama)
* **Arapça Hat Sayısı:** **15 Farklı Hat / Kıraat Rivayeti (Hafs, Verş ve Kālûn dahil)**
* **Veri Bütünlüğü:** `PRAGMA integrity_check = ok` (%100 sıfır kayıp)

```mermaid
flowchart TD
    App["🖥️ Kur'an TV Ön Yüzü (Smart TV / Web / Mobil)"] --> Cache["⚡ Bellek Önbelleği (RAM / Prefetching)"]
    Cache --> API["⚙️ API & Servis Katmanı"]
    API --> Views["👁️ 7 Hazır Görünüm (Mushaf, Kelime, Atlas, Nüzul, Diller)"]
    API --> FTS["🔍 3 FTS5 Arama Motoru (Mealler, Tefsirler, Arapça Kuran)"]
    API --> Core["🗄️ Master Veritabanı (kuran_master_fihrist_v2.db)"]
    Views --> Core
    FTS --> Core
```

---

## 2. Hazır SQL Görünümleri (Views) Kataloğu

Veritabanında karmaşık `JOIN` sorguları yazmaya gerek kalmadan doğrudan çağrılabilecek 7 hazır görünüm:

| # | Görünüm Adı | Görevi ve Kullanım Alanı |
| :-: | :--- | :--- |
| 1 | `v_mushaf_sayfa` | Mushaf sayfası açıldığında sayfanın tüm ayetlerini, Hafs, Verş ve Kālûn dahil 15 hattını tek seferde döner. |
| 2 | `v_mushaf_15lines` | Matbaa kalitesinde 15 satırlı Medine Mushafı mizanpajını satır satır çizer (`line_no`, 1-tabanlı kelime aralıkları ve font isimleri). |
| 3 | `v_turkce_mealler` | Ayetin ilk 5 büyük Türkçe mealini (Diyanet, Elmalılı, Öztürk, Esed, Yıldırım) tek satırda verir. |
| 4 | `v_kelime_tahlil` | Ayetteki her kelimenin Arapça metnini, Türkçe/İngilizce karşılığını, kökünü ve mazi/muzari fiil çekimini getirir. |
| 5 | `v_asbab_al_nuzul` | Ayetin nüzul sebebini, tarihi arka planını ve rivayet kaynağını (Vâhidî) tek sorguda sunar (430 kayıt, 0 yetim). |
| 6 | `v_quran_atlas` | Kur'an'da geçen 32 kutsal mekânın GPS koordinatlarını, açıklamalarını ve ilgili ayetleri haritada göstermek için birleştirir. |
| 7 | `v_diller_ve_mealler` | Frontend dil seçicilerini besler; 72 ISO dili, RTL/LTR yönü, ayet sayıları ve varsayılan resmi meali sunar. |

---

## 3. Işık Hızında Veri Çekme Algoritmaları (Senaryolar)

### Senaryo 1: 15 Satırlı Orijinal Medine Mushafı Renderı (KFGQPC QCF v4)
Smart TV'de basılı Medine Mushafı'nın satır satır aynısını çizmek için `v_mushaf_15lines` kullanılır:

```sql
-- Örnek: 1. Sayfanın (Fatiha) 15 satırlık orijinal mizanpajı (< 0.2 ms)
SELECT page_no, line_no, font_name, verse_key, sure_name, ayah_id, word_start, word_end
FROM v_mushaf_15lines 
WHERE page_no = 1
ORDER BY line_no ASC;
```

### Senaryo 2: Farklı Kıraatlerin Karşılaştırılması (Hafs, Verş ve Kālûn)
Aynı ayeti İslam dünyasındaki 3 ana kıraat rivayetiyle yan yana göstermek:

```sql
SELECT 
    verse_key,
    quran_uthmani AS hafs_rivayeti,
    quran_warsh   AS vers_rivayeti,
    quran_qalun   AS kalun_rivayeti
FROM ayahs 
WHERE verse_key = '1:4';
```

### Senaryo 3: Frontend Sure / Meal Çekme (< 0.1 ms - Kompozit İndeks)
Bir sure açıldığında belirli bir meal edisyonunun tüm ayetlerini ışık hızında getirmek:

```sql
SELECT ayah_id, text 
FROM translations 
WHERE edition_id = 'tr-diyanet-yeni' AND surah_id = 2 
ORDER BY ayah_id ASC;
```

### Senaryo 4: Küresel Tam Metin Arama (FTS5)

```sql
-- 1. Meallerde Küresel Arama (~3 ms)
SELECT t.verse_key, t.edition_id, snippet(fts_translations, 1, '<b>', '</b>', '...', 8)
FROM fts_translations f
JOIN translations t ON f.rowid = t.id
WHERE fts_translations MATCH 'merhamet'
LIMIT 10;

-- 2. Tefsirlerde Hızlı Arama (~34 ms - 113.835 tefsir metninde)
SELECT t.verse_key, t.edition_id, snippet(fts_tafsirs, 1, '<b>', '</b>', '...', 8)
FROM fts_tafsirs f
JOIN tafsirs t ON f.rowid = t.id
WHERE fts_tafsirs MATCH 'ihlas'
LIMIT 10;

-- 3. Arapça Kuran Metninde Harekesiz Arama (1 ms)
SELECT a.verse_key, a.quran_uthmani, snippet(fts_ayahs, 1, '<b>', '</b>', '...', 8)
FROM fts_ayahs f
JOIN ayahs a ON f.rowid = a.rowid
WHERE fts_ayahs MATCH 'الله'
LIMIT 10;
```

---

## 4. 15 Arapça Hat ve Kıraat Referans Tablosu

`metadata_scripts` tablosunda kayıtlı 15 hat:

1. `quran_uthmani`: Resm-i Osmani Medine Hafs (Standart Medine Mushafı)
2. `quran_tajweed`: Renkli Tecvidli Uthmani
3. `quran_imlaei`: Modern Arapça Standart İmla
4. `quran_imlaei_simple`: İmlai Harekesiz Yalın
5. `quran_simple`: Standart Basit Harekeli
6. `quran_simple_clean`: Temiz Harekesiz Arı Metin
7. `quran_indopak`: Asya / Hint-Pakistan Nastaliq
8. `quran_indonesia`: Güneydoğu Asya / Endonezya Mushafı
9. `quran_uthmani2`: Türkiye / Osmanlı Uthmani-2
10. `quran_uthmani_min`: Minimal Uthmani
11. `quran_simple_min`: Minimal Basit Metin
12. `quran_simple_plain`: Yalın Düz Metin
13. `quran_diyanet`: Diyanet İşleri Başkanlığı Resmi Hattı
14. `quran_warsh`: Nâfi Kıraati - Verş Rivayeti (Kuzey Afrika)
15. `quran_qalun`: Nâfi Kıraati - Kālûn Rivayeti (Libya / Tunus)
