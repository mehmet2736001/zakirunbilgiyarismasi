/**
 * Curated master datasets for Zakirun Hafizlik & Quran Learning modules.
 * Mirrors server.py 1:1 with zero behavioral drift.
 */

import { pickRandom, shuffle } from "./quranData";

export interface PuzzleMasterItem {
  id: string;
  question: string;
  answer: string;
  answer_arabic: string;
  surah_id: number;
  ayah_id: number;
  sure_name: string;
  audio_url: string;
}

export interface ClozeTarget {
  word: string;
  suffix: string;
  badge: number;
  order: number;
}

export interface ClozeMasterItem {
  id: string;
  surah_id: number;
  ayah_id: number;
  end_ayah_id?: number;
  sure_name: string;
  reference: string;
  template: string;
  targets: ClozeTarget[];
  audio_url: string;
}

export const BOT_POOL: readonly string[] = [
  "Ahmet Hâfız (30. Cüz)",
  "Zeynep K. (Kısa Sûreler)",
  "Mustafa Y. (Buzzer Rekortmeni)",
  "Hâfız Merve (Kelime Avcısı)",
  "Ömer Faruk (Yâsîn & Mülk)",
  "Fâtıma Zehra (Kıraat Yıldızı)",
  "Bilal H. (Hızlı Hâfız)",
  "Hüseyin R. (Grand Master Hâfız)",
  "Salih E. (Bakara Kaşifi)",
  "Ayşe Betül (Makam Şampiyonu)",
  "Hacer N. (Amme Podyumu)",
  "İbrahim Halil (Tecvid Ustası)",
  "Yusuf K. (Kelime Dehası)",
  "Enes T. (Âyet Dedektifi)",
  "Rümeysa D. (Zirve Takipçisi)",
  "Tarık B. (100 Puan Adayı)",
  "Esra G. (Hızlı Refleks)",
  "Hamza Ç. (Furkan Muhafızı)",
  "Meryem S. (Mülk Bükücü)",
  "Kerem A. (Harf Ustası)",
];

const AVATAR_MAP: Record<string, string> = {
  Ahmet: "👨‍🎓",
  Zeynep: "🧕",
  Mustafa: "⚡",
  Merve: "🌸",
  Ömer: "📖",
  Fâtıma: "✨",
  Bilal: "🎙️",
  Hüseyin: "👑",
  Salih: "🛡️",
  Ayşe: "🌺",
  Hacer: "🏆",
  İbrahim: "📜",
  Yusuf: "🌟",
  Enes: "🔍",
  Rümeysa: "🌙",
  Tarık: "🎯",
  Esra: "⚡",
  Hamza: "🦁",
  Meryem: "🕊️",
  Kerem: "💎",
};

export function getBotAvatar(botName: string): string {
  for (const [key, emoji] of Object.entries(AVATAR_MAP)) {
    if (botName.includes(key)) return emoji;
  }
  return "👨‍🎓";
}

export interface EloRow {
  player_name: string;
  elo_rating: number;
  hifz_tier: string;
  streak_count: number;
  accuracy_pct: number;
  last_updated: number;
}

export const DEFAULT_ELO_STARTERS: readonly Omit<EloRow, "last_updated">[] = [
  { player_name: "İbrahim Halil (Tecvid Ustası)", elo_rating: 2150, hifz_tier: "Hâfız-ı Mütkın (Usta)", streak_count: 12, accuracy_pct: 98.5 },
  { player_name: "Hüseyin R. (Grand Master Hâfız)", elo_rating: 2100, hifz_tier: "Hâfız-ı Mütkın (Usta)", streak_count: 9, accuracy_pct: 97.0 },
  { player_name: "Zeynep K. (Kısa Sûreler)", elo_rating: 1950, hifz_tier: "Müntehi (İleri)", streak_count: 7, accuracy_pct: 95.2 },
  { player_name: "Ahmet Hâfız (30. Cüz)", elo_rating: 1900, hifz_tier: "Müntehi (İleri)", streak_count: 6, accuracy_pct: 94.0 },
  { player_name: "Hâfız Merve (Kelime Avcısı)", elo_rating: 1850, hifz_tier: "Müntehi (İleri)", streak_count: 5, accuracy_pct: 93.5 },
  { player_name: "Fâtıma Zehra (Kıraat Yıldızı)", elo_rating: 1800, hifz_tier: "Müntehi (İleri)", streak_count: 4, accuracy_pct: 91.0 },
  { player_name: "Ayşe Betül (Makam Şampiyonu)", elo_rating: 1750, hifz_tier: "Mutavassıt (Orta)", streak_count: 3, accuracy_pct: 89.5 },
  { player_name: "Ömer Faruk (Yâsîn & Mülk)", elo_rating: 1700, hifz_tier: "Mutavassıt (Orta)", streak_count: 3, accuracy_pct: 88.0 },
  { player_name: "Mustafa Y. (Buzzer Rekortmeni)", elo_rating: 1650, hifz_tier: "Mutavassıt (Orta)", streak_count: 2, accuracy_pct: 86.5 },
  { player_name: "Bilal H. (Hızlı Hâfız)", elo_rating: 1600, hifz_tier: "Mutavassıt (Orta)", streak_count: 2, accuracy_pct: 85.0 },
  { player_name: "Hacer N. (Amme Podyumu)", elo_rating: 1550, hifz_tier: "Mutavassıt (Orta)", streak_count: 2, accuracy_pct: 84.0 },
  { player_name: "Yusuf K. (Kelime Dehası)", elo_rating: 1500, hifz_tier: "Mutavassıt (Orta)", streak_count: 1, accuracy_pct: 82.5 },
  { player_name: "Rümeysa D. (Zirve Takipçisi)", elo_rating: 1450, hifz_tier: "Mutavassıt (Orta)", streak_count: 1, accuracy_pct: 81.0 },
  { player_name: "Salih E. (Bakara Kaşifi)", elo_rating: 1400, hifz_tier: "Mutavassıt (Orta)", streak_count: 1, accuracy_pct: 79.5 },
  { player_name: "Siz (Yarışmacı)", elo_rating: 1350, hifz_tier: "Mutavassıt (Orta)", streak_count: 1, accuracy_pct: 80.0 },
  { player_name: "Tarık B. (100 Puan Adayı)", elo_rating: 1300, hifz_tier: "Mübtedi (Başlangıç)", streak_count: 0, accuracy_pct: 76.0 },
  { player_name: "Esra G. (Hızlı Refleks)", elo_rating: 1250, hifz_tier: "Mübtedi (Başlangıç)", streak_count: 0, accuracy_pct: 74.0 },
  { player_name: "Enes T. (Âyet Dedektifi)", elo_rating: 1200, hifz_tier: "Mübtedi (Başlangıç)", streak_count: 0, accuracy_pct: 72.0 },
  { player_name: "Hamza Ç. (Furkan Muhafızı)", elo_rating: 1150, hifz_tier: "Mübtedi (Başlangıç)", streak_count: 0, accuracy_pct: 70.0 },
  { player_name: "Meryem S. (Mülk Bükücü)", elo_rating: 1100, hifz_tier: "Mübtedi (Başlangıç)", streak_count: 0, accuracy_pct: 68.0 },
  { player_name: "Kerem A. (Harf Ustası)", elo_rating: 1050, hifz_tier: "Mübtedi (Başlangıç)", streak_count: 0, accuracy_pct: 65.0 },
];

export const DEFAULT_LEADERBOARD = DEFAULT_ELO_STARTERS.filter((b) => b.player_name !== "Siz (Yarışmacı)").map(
  (b, idx) => ({
    player_name: b.player_name,
    total_points: 280 - idx * 8,
    matches_played: idx < 3 ? 3 : 2,
    highest_score: Math.min(100, 75 + (idx % 6) * 5),
    last_active: Math.floor(Date.now() / 1000) - (idx + 1) * 300,
  })
);

export const QURANIC_PUZZLES_MASTER: readonly PuzzleMasterItem[] = [
  { id: "puz-1", question: "Fil Sûresi 3. âyette Kâbe'yi korumak üzere Ebrehe'nin ordusu üzerine sürü sürü gönderilen kuşların adı?", answer: "EBABİL", answer_arabic: "أَبَابِيلَ", surah_id: 105, ayah_id: 3, sure_name: "Fil", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/105003.mp3" },
  { id: "puz-2", question: "Mülk Sûresi 1. âyette 'Mutlak hükümranlık ve egemenlik elinde olan Allah yüceler yücesidir' âyetinde geçen ve sûreye adını veren kelime?", answer: "MÜLK", answer_arabic: "ٱلْمُلْكُ", surah_id: 67, ayah_id: 1, sure_name: "Mülk", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/067001.mp3" },
  { id: "puz-3", question: "Bakara Sûresi 255. âyette (Âyetü'l-Kürsî) Allah'ın 'Gökleri ve yeri ayakta tutan, yarattıklarını sevk ve idare eden' yüce esmâsı?", answer: "KAYYUM", answer_arabic: "ٱلْقَيُّومُ", surah_id: 2, ayah_id: 255, sure_name: "Bakara", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/002255.mp3" },
  { id: "puz-4", question: "Bakara Sûresi 255. âyette Allah Teâlâ'nın 'Daima diri, ezeli ve ebedi hayat sahibi olan' esmâ-i hüsnâsı?", answer: "HAYY", answer_arabic: "ٱلْحَىُّ", surah_id: 2, ayah_id: 255, sure_name: "Bakara", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/002255.mp3" },
  { id: "puz-5", question: "Nebe Sûresi 7. âyette yeryüzünün sarsılmaması ve dengesi için dağların birer ne kılındığı bildirilmektedir?", answer: "KAZIK", answer_arabic: "أَوْتَادًا", surah_id: 78, ayah_id: 7, sure_name: "Nebe", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/078007.mp3" },
  { id: "puz-6", question: "Fâtiha Sûresi 6. âyette geçen ve 'Bizi dosdoğru yola ilet' duasında zikredilen sırat-ı ne?", answer: "MÜSTAKİM", answer_arabic: "ٱلْمُسْتَقِيمَ", surah_id: 1, ayah_id: 6, sure_name: "Fâtiha", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/001006.mp3" },
  { id: "puz-7", question: "Kur'an-ı Kerim'de 31 defa 'Rabbinizin hangi nimetlerini yalanlayabilirsiniz' âyetinin tekrarlandığı 55. mübarek sûremiz?", answer: "RAHMAN", answer_arabic: "ٱلرَّحْمَـٰنُ", surah_id: 55, ayah_id: 1, sure_name: "Rahmân", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/055001.mp3" },
  { id: "puz-8", question: "İhlâs Sûresi 2. âyette Allah'ın 'Hiçbir şeye muhtaç olmayan, aksine her varlığın O'na muhtaç olduğu' yüce sıfatı?", answer: "SAMED", answer_arabic: "ٱلصَّمَدُ", surah_id: 112, ayah_id: 2, sure_name: "İhlâs", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/112002.mp3" },
  { id: "puz-9", question: "Kadir Gecesi'nin 'bin aydan daha hayırlı' olduğunu ve Kur'an'ın bu gecede indirildiğini bildiren 97. sûremiz?", answer: "KADİR", answer_arabic: "ٱلْقَدْرِ", surah_id: 97, ayah_id: 1, sure_name: "Kadir", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/097001.mp3" },
  { id: "puz-10", question: "Peygamber Efendimiz'e (s.a.v.) müjdelenen 'tükenmez hayır, bolluk ve cennet havuzu' anlamına gelen 108. sûre?", answer: "KEVSER", answer_arabic: "ٱلْكَوْثَرَ", surah_id: 108, ayah_id: 1, sure_name: "Kevser", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/108001.mp3" },
  { id: "puz-11", question: "İlk inen âyetleri içeren ve 'Yaratan Rabbinin adıyla oku!' emriyle başlayan 96. sûre?", answer: "ALAK", answer_arabic: "عَلَقٍ", surah_id: 96, ayah_id: 2, sure_name: "Alak", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/096001.mp3" },
  { id: "puz-12", question: "Peygamber Efendimiz (s.a.v.) tarafından 'Kur'an'ın kalbi' olarak nitelendirilen 36. sûremiz?", answer: "YASİN", answer_arabic: "يسٓ", surah_id: 36, ayah_id: 1, sure_name: "Yâsîn", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/036001.mp3" },
  { id: "puz-13", question: "Kur'an-ı Kerim'i baştan sona ezberleyip kalbinde muhafaza eden kimseye verilen şerefli unvan?", answer: "HAFIZ", answer_arabic: "حَفِيظٌ", surah_id: 11, ayah_id: 57, sure_name: "Hûd", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/011057.mp3" },
  { id: "puz-14", question: "Zelzele Sûresi'nde yerin şiddetle sarsılacağı ve herkesin zerre miktarı amelini göreceği dehşetli gün?", answer: "KIYAMET", answer_arabic: "ٱلْقِيَـٰمَةِ", surah_id: 75, ayah_id: 1, sure_name: "Kıyâme", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/075001.mp3" },
  { id: "puz-15", question: "Kur'an-ı Kerim'in en uzun sûresi olan ve 286 âyet ihtiva eden mübarek sûremiz?", answer: "BAKARA", answer_arabic: "ٱلْبَقَرَةِ", surah_id: 2, ayah_id: 67, sure_name: "Bakara", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/002067.mp3" },
  { id: "puz-16", question: "Nâs Sûresi 4. âyette insanların kalbine sinsi vesveseler fısıldayan şerli varlığın Kur'an'daki sıfatı?", answer: "HANNAS", answer_arabic: "ٱلْخَنَّاسِ", surah_id: 114, ayah_id: 4, sure_name: "Nâs", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/114004.mp3" },
  { id: "puz-17", question: "Tîn Sûresi 1. âyette üzerine yemin edilen mübarek zeytin ve diğer meyve?", answer: "İNCİR", answer_arabic: "ٱلتِّينِ", surah_id: 95, ayah_id: 1, sure_name: "Tîn", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/095001.mp3" },
  { id: "puz-18", question: "Hümeze Sûresi'nde mal toplayıp onu sayan dedikoducuların atılacağı, kemikleri kıran ve yüreklere tırmanan ateş?", answer: "HUTAME", answer_arabic: "ٱلْحُطَمَةُ", surah_id: 104, ayah_id: 4, sure_name: "Hümeze", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/104004.mp3" },
  { id: "puz-19", question: "Âdiyât Sûresi 1. âyette soluk soluğa koşan ve tırnaklarıyla kıvılcım saçan savaş binekleri?", answer: "ATLAR", answer_arabic: "وَٱلْعَـٰدِيَـٰتِ", surah_id: 100, ayah_id: 1, sure_name: "Âdiyât", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/100001.mp3" },
  { id: "puz-20", question: "Şems Sûresi 1. âyette üzerine ve aydınlığına yemin edilen gök cismi?", answer: "GÜNEŞ", answer_arabic: "وَٱلشَّمْسِ", surah_id: 91, ayah_id: 1, sure_name: "Şems", audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/091001.mp3" },
];

export const QURANIC_CLOZE_BLOCKS_MASTER: readonly ClozeMasterItem[] = [
  {
    id: "cloze-1", surah_id: 30, ayah_id: 14, end_ayah_id: 14, sure_name: "Rûm", reference: "Rum, 30/14",
    template: "{0}in kopacağı gün, {1} o gün müminler ve {2}ler birbirinden ayrılacaklardır.",
    targets: [
      { word: "KIYAMET", suffix: "in", badge: 7, order: 0 },
      { word: "İŞTE", suffix: "", badge: 4, order: 1 },
      { word: "KAFİR", suffix: "ler", badge: 5, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/030014.mp3",
  },
  {
    id: "cloze-2", surah_id: 2, ayah_id: 255, end_ayah_id: 255, sure_name: "Bakara", reference: "Bakara, 2/255 (Âyetü'l-Kürsî)",
    template: "Allah, O'ndan başka hiçbir {0} yoktur; O {1}dir, bütün varlığı ayakta tutan {2}dur.",
    targets: [
      { word: "İLAH", suffix: "", badge: 4, order: 0 },
      { word: "DİRİ", suffix: "dir", badge: 4, order: 1 },
      { word: "KAYYUM", suffix: "dur", badge: 6, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/002255.mp3",
  },
  {
    id: "cloze-3", surah_id: 1, ayah_id: 5, end_ayah_id: 6, sure_name: "Fâtiha", reference: "Fâtiha, 1/5-6",
    template: "(Rabbimiz!) Yalnız sana {0} eder ve yalnız senden {1} dileriz. Bizi {2} yola ilet.",
    targets: [
      { word: "KULLUK", suffix: "", badge: 6, order: 0 },
      { word: "YARDIM", suffix: "", badge: 6, order: 1 },
      { word: "DOĞRU", suffix: "", badge: 5, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/001005.mp3",
  },
  {
    id: "cloze-4", surah_id: 112, ayah_id: 1, end_ayah_id: 4, sure_name: "İhlâs", reference: "İhlâs, 112/1-4",
    template: "De ki: O Allah tektir. Allah {0}dir. O {1} ve doğmamıştır. O'na hiçbir şey {2} değildir.",
    targets: [
      { word: "SAMED", suffix: "dir", badge: 5, order: 0 },
      { word: "DOĞURMAMIŞ", suffix: "", badge: 10, order: 1 },
      { word: "DENK", suffix: "", badge: 4, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/112001.mp3",
  },
  {
    id: "cloze-5", surah_id: 103, ayah_id: 1, end_ayah_id: 3, sure_name: "Asr", reference: "Asr, 103/1-3",
    template: "{0}a andolsun ki insan kesin bir {1} içindedir. Ancak iman edip {2} amel işleyenler müstesnadır.",
    targets: [
      { word: "ASIR", suffix: "a", badge: 4, order: 0 },
      { word: "ZİYAN", suffix: "", badge: 5, order: 1 },
      { word: "SALİH", suffix: "", badge: 5, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/103001.mp3",
  },
  {
    id: "cloze-6", surah_id: 97, ayah_id: 1, end_ayah_id: 3, sure_name: "Kadir", reference: "Kadir, 97/1-3",
    template: "Şüphesiz biz onu {0} gecesinde indirdik. Kadir gecesi {1} aydan daha {2}dır.",
    targets: [
      { word: "KADİR", suffix: "", badge: 5, order: 0 },
      { word: "BİN", suffix: "", badge: 3, order: 1 },
      { word: "HAYIRLI", suffix: "dır", badge: 7, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/097001.mp3",
  },
  {
    id: "cloze-7", surah_id: 105, ayah_id: 1, end_ayah_id: 3, sure_name: "Fil", reference: "Fil, 105/1-3",
    template: "Görmedin mi Rabbin {0} ordusuna ne yaptı? Tuzaklarını {1} çıkarmadı mı? Üzerlerine {2} kuşlarını saldı.",
    targets: [
      { word: "FİL", suffix: "", badge: 3, order: 0 },
      { word: "BOŞA", suffix: "", badge: 4, order: 1 },
      { word: "EBABİL", suffix: "", badge: 6, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/105001.mp3",
  },
  {
    id: "cloze-8", surah_id: 108, ayah_id: 1, end_ayah_id: 2, sure_name: "Kevser", reference: "Kevser, 108/1-2",
    template: "Şüphesiz biz sana {0}i verdik. O halde yalnız Rabbin için {1} kıl ve {2} kes.",
    targets: [
      { word: "KEVSER", suffix: "i", badge: 6, order: 0 },
      { word: "NAMAZ", suffix: "", badge: 5, order: 1 },
      { word: "KURBAN", suffix: "", badge: 6, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/108001.mp3",
  },
  {
    id: "cloze-9", surah_id: 95, ayah_id: 1, end_ayah_id: 4, sure_name: "Tîn", reference: "Tîn, 95/1-4",
    template: "{0}e ve {1}e andolsun. Sînâ dağına ve bu {2} şehre ki biz insanı en {3} biçimde yarattık.",
    targets: [
      { word: "İNCİR", suffix: "e", badge: 5, order: 0 },
      { word: "ZEYTİN", suffix: "e", badge: 6, order: 1 },
      { word: "GÜVENLİ", suffix: "", badge: 7, order: 2 },
      { word: "GÜZEL", suffix: "", badge: 5, order: 3 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/095001.mp3",
  },
  {
    id: "cloze-10", surah_id: 67, ayah_id: 1, end_ayah_id: 2, sure_name: "Mülk", reference: "Mülk, 67/1-2",
    template: "Hükümranlık kudretinde olan Allah yücedir. O, hanginizin amelce daha güzel olduğunu sınamak için {0}ü ve {1}ı yaratandır.",
    targets: [
      { word: "ÖLÜM", suffix: "ü", badge: 4, order: 0 },
      { word: "HAYAT", suffix: "ı", badge: 5, order: 1 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/067001.mp3",
  },
  {
    id: "cloze-11", surah_id: 55, ayah_id: 1, end_ayah_id: 4, sure_name: "Rahmân", reference: "Rahmân, 55/1-4",
    template: "{0} olan Allah, {1}ı öğretti. İnsanı {2}, ona {3}ı öğretti.",
    targets: [
      { word: "RAHMAN", suffix: "", badge: 6, order: 0 },
      { word: "KURAN", suffix: "ı", badge: 5, order: 1 },
      { word: "YARATTI", suffix: "", badge: 7, order: 2 },
      { word: "BEYAN", suffix: "ı", badge: 5, order: 3 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/055001.mp3",
  },
  {
    id: "cloze-12", surah_id: 96, ayah_id: 1, end_ayah_id: 3, sure_name: "Alak", reference: "Alak, 96/1-3",
    template: "Yaratan Rabbinin adıyla {0}! O, insanı bir {1}tan yarattı. Oku! Senin Rabbin en büyük {2} sahibidir.",
    targets: [
      { word: "OKU", suffix: "", badge: 3, order: 0 },
      { word: "ALAK", suffix: "tan", badge: 4, order: 1 },
      { word: "KEREM", suffix: "", badge: 5, order: 2 },
    ],
    audio_url: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/096001.mp3",
  },
];

export const BEGINNER_AYAH_COORDINATES: readonly [number, number][] = [
  [1, 5],
  [113, 2],
  [113, 3],
  [105, 1],
  [105, 2],
  [105, 3],
  [109, 2],
  [109, 3],
  [111, 1],
  [111, 2],
  [111, 3],
  [100, 9],
  [101, 6],
  [102, 4],
  [104, 1],
];

export const DEFAULT_TOURNAMENTS_META = [
  { tournament_id: "tourn-amme-16", title: "Haftalık 30. Cüz Amme Şampiyonası", category: "30. Cüz (Amme)", bracket_size: 16, current_round: "Son 16", status: "active" },
  { tournament_id: "tourn-yasin-mulk", title: "Yâsîn, Mülk & Rahmân İhtisas Kupası", category: "Yâsîn & Mülk", bracket_size: 16, current_round: "Son 16", status: "active" },
  { tournament_id: "tourn-bakara", title: "Bakara & Âl-i İmrân Büyük Hıfz Karşılaşması", category: "Bakara & Âl-i İmrân", bracket_size: 8, current_round: "Çeyrek Final", status: "active" },
  { tournament_id: "tourn-buzzer-speed", title: "Hızlı Âyet Refleks Şampiyonası", category: "Genel Kur'an", bracket_size: 16, current_round: "Son 16", status: "active" },
] as const;

export interface TournamentMatch {
  id: string;
  player1: { name: string; score: number };
  player2: { name: string; score: number };
  winner: string | null;
  status: string;
  is_user_match: boolean;
}

export interface TournamentBracket {
  tournament_id: string;
  title: string;
  category: string;
  bracket_size: number;
  max_points: number;
  rounds: Array<{
    round_index: number;
    name: string;
    matches: TournamentMatch[];
  }>;
  champion: string | null;
}

export function buildTournamentBracketTree(
  tournamentId: string,
  title: string,
  category: string,
  bracketSize: number
): TournamentBracket {
  const bots = shuffle(BOT_POOL).slice(0, bracketSize - 1);
  const pool = ["Siz (Yarışmacı)", ...bots];

  const matchesR1: TournamentMatch[] = [];
  const numMatches = Math.floor(pool.length / 2);
  for (let i = 0; i < numMatches; i++) {
    const p1 = pool[i * 2];
    const p2 = pool[i * 2 + 1];
    const isUser = p1 === "Siz (Yarışmacı)" || p2 === "Siz (Yarışmacı)";
    const s1 = isUser ? 0 : pickRandom([75, 80, 85, 90, 95]);
    const s2 = isUser ? 0 : pickRandom([60, 65, 70, 75, 80]);
    matchesR1.push({
      id: `m${i + 1}`,
      player1: { name: p1, score: s1 },
      player2: { name: p2, score: s2 },
      winner: isUser ? null : s1 >= s2 ? p1 : p2,
      status: isUser ? "ready" : "completed",
      is_user_match: isUser,
    });
  }

  const rounds: TournamentBracket["rounds"] = [
    { round_index: 1, name: bracketSize === 16 ? "Son 16" : "Çeyrek Final", matches: matchesR1 },
  ];

  let nextCount = Math.floor(numMatches / 2);
  let roundIdx = 2;
  let matchCounter = matchesR1.length + 1;
  while (nextCount >= 1) {
    const rName = nextCount === 4 ? "Çeyrek Final" : nextCount === 2 ? "Yarı Final" : "Büyük Final";
    const rMatches: TournamentMatch[] = [];
    for (let j = 0; j < nextCount; j++) {
      rMatches.push({
        id: `m${matchCounter++}`,
        player1: { name: "TBD", score: 0 },
        player2: { name: "TBD", score: 0 },
        winner: null,
        status: "waiting",
        is_user_match: false,
      });
    }
    rounds.push({ round_index: roundIdx++, name: rName, matches: rMatches });
    nextCount = Math.floor(nextCount / 2);
  }

  return {
    tournament_id: tournamentId,
    title,
    category,
    bracket_size: bracketSize,
    max_points: 100,
    rounds,
    champion: null,
  };
}
