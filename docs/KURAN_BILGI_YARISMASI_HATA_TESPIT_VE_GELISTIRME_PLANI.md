# 🔍 Kur'an Bilgi Yarışması // Hata Tespit Raporu ve Geliştirme Planı

Bu belge; **Kur'an Bilgi Yarışması'nda (`/oyun/bilgi-yarismasi` ve `/api/gameshow/ladder`)** kullanıcıların karşılaştığı:
1. *"Aynı seçeneğin 2 defa yazılması"*
2. *"Doğru cevabın seçeneklerde bulunamaması veya doğru tıklandığı halde sistemin yanlış sayması"*

hatalarının 4.400 soruluk simülasyonla yapılan **derin kök neden tespitini** ve bu hataları sıfırlayacak **kesin geliştirme planını** içerir.

---

## 1. Canlı Simülasyon & Teşhis Bulguları (4.400 Soru Analizi)

Sunucuda çalışan soru üretim motoru üzerinde 4.400 soru taranarak yapılan ölçümde şu somut veriler kaydedilmiştir:

| Hata / Risk Kategorisi | 4.400 Soruda Karşılaşılma | Hatanın Kullanıcıya Yansıması |
| :--- | :---: | :--- |
| **Birebir Aynı Seçenek Tekrarı (Dups)** | **8 Soru** | Aynı kelime seçeneklerde 2 defa yer alıyor (Örn: A ve D şıkkı aynı). |
| **Kelimeye Bitişik Vakıf İşareti (Waqf)** | **1.286 Soru (%29.2)** | Kelimenin sonunda `ۘ`, `ۚ`, `ۖ`, `ۜ`, `ۗ`, `ۙ`, `ؕ` işaretleri bitişik kalıyor. |
| **Çok Sûrede Geçen Belirsiz Âyetler** | **136 Soru** | Hurûf-ı Mukattaa (`الم`, `حم`) veya tekrarlanan âyetler tek sûreye mal ediliyor. |

```mermaid
flowchart TD
    subgraph KökNedenler["Tespit Edilen 4 Temel Kök Neden"]
        KN1["1. Liste İçi Duplication<br/>(Deduplication Yapılmadan random.sample Kullanılması)"]
        KN2["2. Bitişik Vakıf İşaretleri<br/>(Kelime sonuna yapışan ۘ ۚ ۖ işaretleri)"]
        KN3["3. İndeks Çakışması<br/>(Kullanıcı doğru kelimeye basıyor ama 2. kopyası olduğu için eleniyor)"]
        KN4["4. Birden Fazla Sûrede Geçen Âyetler<br/>(Örn: 'الم' 6 farklı sûrede var)"]
    end

    KN1 --> Netice["HATA: Aynı Seçenek 2 Kere Yazılıyor<br/>VE Doğru Tıklama Yanlış Sayılıyor"]
    KN2 --> Netice
    KN3 --> Netice
    KN4 --> Netice
```

---

## 2. Kök Nedenlerin Ayrıntılı Analizi

### Kök Neden 1: Küme (Set) Yerine Yinelenen Listeden Örnekleme Yapılması
- **Mevcut Kod (`server.py` line 1731-1769):**
  ```python
  c.execute("SELECT quran_uthmani2 FROM ayahs ORDER BY RANDOM() LIMIT 50")
  global_words = [w for txt in raw_texts for w in txt.split() if len(w) >= 2]
  distractors = [w for w in global_words if w != correct_word]
  wrong_choices = random.sample(distractors, 3)
  ```
- **Hata:** `global_words` içinde *"مِنْ"*, *"اللّٰهِ"*, *"وَمَا"* gibi kelimeler 10-15 defa tekrarlanmaktadır. `distractors` bir `list` olduğu için `random.sample` bu listeden indeks bazlı 3 eleman seçtiğinde **aynı kelimeyi iki farklı indeksten seçebilmektedir.**
- **Somut Örnek (Canlı Logdan):**
  - Soru (Fil Sûresi): Seçenekler: `["بِاللّٰهِ", "فَجَعَلَهُمْ", "مِنْهُمْ", "بِاللّٰهِ"]` (A ve D şıkkı aynı!)
  - Soru (Âl-i İmrân): Seçenekler: `["غَيْرَ", "مِنْ", "مِنْ", "اَيُّهَا"]` (B ve C şıkkı aynı!)

---

### Kök Neden 2: Sahte Yanlış Cevap İllüzyonu (İndeks Çakışması)
- Seçeneklerde 2 tane aynı kelime çıktığında (örneğin hem B hem D şıkkı `مِنْ`), doğru cevap da bu kelime olduğunda:
  ```python
  corr_idx = options.index(correct_word) # Her zaman İLK bulunan indeksi (1) alır
  ```
- Kullanıcı ekranda doğru gördüğü D şıkkına (`idx = 3`) tıkladığında, istemci `idx === q.correct_index` (yani `3 === 1`) kontrolü yapar.
- **Sonuç:** Kullanıcı **doğru kelimeye tıkladığı halde** sistem yanlış sayar, kırmızı yakar ve eler! Kullanıcı da haklı olarak: *"Doğru cevabı tıkladım ama sistem kabul etmedi / Doğru cevap seçeneklerde yoktu"* geri bildirimini verir.

---

### Kök Neden 3: Kelimeye Bitişik Kuranî Vakıf/Secavend İşaretleri (1.286 Soru!)
- Kuran metninde kelimelerin peşine secavend işaretleri (`ۘ` lâzım, `ۚ` câiz, `ۖ` fasl, `ۜ` sekte, `ۗ`, `ۙ`, `ؕ`) boşluksuz yapışık gelir:
  - Örnek: `عَلِيمٌۘ`, `شَیْءٍؕ`, `الْمُحْسِنٖينَۚ`, `يَغْشٰىۙ`
- Çeldirici kelimeler havuzundan gelen kelime yalın `عَلِيمٌ` iken, âyetten çekilen kelime `عَلِيمٌۘ` olabilmektedir.
- Kullanıcı metinde yalın hali ararken seçenek secavendli gelmekte veya `w != correct_word` kontrolü secavend yüzünden aynı kelimeyi farklı kelime sanarak iki varyantını da seçeneklere koymaktadır.

---

### Kök Neden 4: Sûre İsmi Sorularında Ortak Âyet Belirsizliği
- `surah_name` modunda (*"«...» âyeti hangi mübarek sûremizde yer alır?"*):
  - Sistem rastgele `الم`, `الر`, `حم` gibi Hurûf-ı Mukattaa âyetlerini veya `فَبِاَيِّ اٰلَاءِ رَبِّكُمَا تُكَذِّبَانِ`, `وَيْلٌ يَوْمَئِذٍ لِلْمُكَذِّبٖينَ` gibi nakarat âyetleri seçebilmektedir.
  - Örneğin `الم` âyeti **Bakara, Âl-i İmrân, Ankebût, Rûm, Lokmân ve Secde** olmak üzere 6 ayrı sûrenin ilk âyetidir.
  - Soru Rûm sûresini baz aldığında, çeldiriciler arasına Bakara veya Âl-i İmrân geldiğinde (veya şıklarda kullanıcının bildiği sûre yer almadığında) kullanıcı *"Doğru sûre seçeneklerde yok"* hissi yaşamaktadır.

---

## 3. Kesin Çözüm ve Geliştirme Mimarisi

```mermaid
flowchart TD
    AyahText["Âyet Metni Alınır"] --> CleanWaqf["1. Vakıf ve Secavend İşaretleri Temizlenir<br/>(clean_quran_word)"]
    CleanWaqf --> WordCheck{"Soru Türü Nedir?"}
    
    WordCheck -- "Eksik Kelime (missing_word)" --> TargetWord["Hedef Kelime Seçilir"]
    TargetWord --> FilterPool["2. Çeldirici Havuzu Kümeleştirilir<br/>(set ve len >= 3 filtreleme)"]
    FilterPool --> Build4["3. Kesin 4 Benzersiz Seçenek Üretilir<br/>[Doğru] + [3 Farklı Çeldirici]"]
    Build4 --> GuaranteeCheck{"Seçenek Sayısı Tam 4 ve<br/>Hepsi Birbirinden Farklı mı?"}
    GuaranteeCheck -- "Evet" --> SuccessQ["Soruyu Karıştır ve Ekle"]
    GuaranteeCheck -- "Hayır" --> DedupeFix["Yedek Benzersiz Havuzdan Tamamla"] --> SuccessQ

    WordCheck -- "Sûre Adı (surah_name)" --> LengthFilter{"Âyet Uzunluğu >= 4 Kelime mi<br/>ve Yalnızca Tek Sûrede mi Geçiyor?"}
    LengthFilter -- "Evet" --> SurahOpts["4 Benzersiz Sûre İsmi Ata"] --> SuccessQ
    LengthFilter -- "Hayır (Kısa / Ortak Âyet)" --> SwitchToWord["Otomatik missing_word Moduna Dönüştür"] --> TargetWord
```

---

## 4. Uygulama Adımları (Geliştirme Planı)

### Faz 1: `server.py` Soru Üretim Motorunun Yenilenmesi
1. **Vakıf Temizleme Fonksiyonu:**
   ```python
   WAQF_CHARS = '\u06d6\u06d7\u06d8\u06d9\u06da\u06db\u06dc\u06df\u06e0\u06e1\u06e2\u06e4\u06e9\u06ed'
   def clean_quran_word(w: str) -> str:
       # Kelime sonundaki secavend ve vakıf işaretlerini temizler
       return re.sub(r'[\u06d6-\u06ed\s\.\,\;\:\!\?]', '', w).strip()
   ```
2. **Çeldirici Havuzunun `set()` ile Benzersiz Kılınması:**
   - 100 âyetten çekilen kelimeler temizlenip `set()` içine alınır.
   - `clean_correct` kelimesi ve türevleri çeldirici kümesinden mutlak olarak çıkarılır.
3. **4 Seçenek Bütünlüğü & Güvence Döngüsü:**
   - `options = [clean_correct]`
   - `wrong_choices = random.sample(unique_distractors, 3)`
   - `options = list(dict.fromkeys(options))` (Asla mükerrer olamaz)
   - Eğer herhangi bir sebeple seçenek sayısı 4'ten az kalırsa, yedek garantili kelime havuzundan (`["عَلِيمٌ", "حَكِيمٌ", "غَفُورٌ", "رَحِيمٌ", "بَصِيرٌ"]`) benzersiz olanlar eklenerek **tam 4 farklı şık garanti edilir.**
4. **Sûre İsmi Sorularında Filtreleme:**
   - Yalnızca kelime sayısı 4 veya daha fazla olan ve Kuran'da yalnızca tek bir sûrede geçen âyetler `surah_name` sorusu yapılır. Hurûf-ı Mukattaa (`الم` vb.) ve ortak âyetler bu moddan tamamen men edilir.

### Faz 2: `oyun_bilgi_yarismasi.html` Arayüz Hatalarının Giderilmesi
1. `recordMistake` fonksiyonundaki tanımsız `optIndex` değişkeni `idx` ile düzeltilir.
2. `q.options[q.correct_index].text` hatası düzeltilerek doğrudan `q.options[q.correct_index]` string değeri okunur.
3. Seçenek butonlarında metin gösterimi `clean_quran_word` filtresinden geçirilerek ekranda kırık/kaymış vakıf simgeleri önlenir.

### Faz 3: Otomasyon Testlerinin Güncellenmesi
1. `test_gameshow_suite.py` test süitine:
   - 100 soru merdiveni (1.100 soru) boyunca **0 mükerrer seçenek** testi eklenir.
   - Doğru cevabın seçenekler arasında kesinlikle 1 ve yalnız 1 defa bulunduğunun matematiksel doğrulaması eklenir.

---

## 5. Doğrulama ve Başarı Kriterleri

- [ ] Hiçbir soruda (11 basamağın hiçbirinde) aynı seçenek 2 defa gösterilmeyecek (`len(set(options)) == 4`).
- [ ] Doğru cevap her zaman seçeneklerin tam içinde yer alacak ve doğru indekse (`correct_index`) işaret edecek.
- [ ] Secavend işaretleri kelimeye yapışarak görsel karmaşa yaratmayacak.
- [ ] Çok sûrede geçen belirsiz kısa âyetler sûre bulma sorusu olarak sorulmayacak.
- [ ] Test süitindeki tüm testler %100 başarıyla tamamlanacak.
