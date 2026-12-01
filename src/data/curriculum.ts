export interface LessonSummary {
  id: string;
  meeting: string;
  tp: string;
  title: string;
  summary: string;
  exampleProblem: string;
  keyRule: string;
}

export type QuestionType = 'mcq' | 'shade' | 'compare' | 'order';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  topicTag: string;
  prompt: string;
  hint?: string;
  explanation: string;
  // For 'mcq'
  options?: string[];
  correctIndex?: number;
  visualPair?: {
    a: { num: number; den: number; label?: string };
    b?: { num: number; den: number; label?: string };
    shape?: 'circle' | 'rect' | 'cup';
  };
  // For 'shade'
  targetFraction?: { num: number; den: number; shape: 'circle' | 'rect' };
  // For 'compare'
  comparePair?: {
    a: { num: number; den: number; label?: string };
    b: { num: number; den: number; label?: string };
    answer: '<' | '=' | '>';
  };
  // For 'order'
  orderTask?: {
    direction: 'asc' | 'desc';
    fractions: { num: number; den: number }[];
  };
}

export interface QuizPack {
  id: string;
  title: string;
  subtitle: string;
  tpLabel: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  criteria: string;
  tier: 'gold' | 'silver' | 'bronze' | 'special';
}

export interface StudentEntry {
  id: string;
  name: string;
  avatarColor: string;
  totalPoints: number;
  bestQuizScore: number;
  quizzesCompleted: number;
  bestStreak: number;
  badges: string[];
  isCurrentUser?: boolean;
}

export const LESSON_SUMMARIES: LessonSummary[] = [
  {
    id: 'p1',
    meeting: 'Pertemuan 1',
    tp: 'TP 5.3.1 (Bagian 1)',
    title: 'Membandingkan Pecahan Secara Visual',
    summary:
      'Pecahan dilambangkan a/b (a = pembilang, b = penyebut). Semakin luas bagian bangun datar yang diarsir pada ukuran keseluruhan yang sama, semakin besar nilai pecahannya.',
    exampleProblem:
      'Andi mendapat 2/3 bagian pizza, sedangkan Budi mendapat 3/4 bagian pizza yang sama besar. Siapa yang mendapat bagian lebih banyak?',
    keyRule: 'Jika pembilang sama, semakin kecil penyebut maka nilai tiap bagiannya semakin besar (contoh: 1/2 > 1/3).',
  },
  {
    id: 'p2',
    meeting: 'Pertemuan 2',
    tp: 'TP 5.3.1 (Bagian 2)',
    title: 'Mengurutkan Pecahan dengan KPK',
    summary:
      'Untuk membandingkan dan mengurutkan pecahan berpenyebut berbeda tanpa menggambar, samakan terlebih dahulu penyebutnya menggunakan KPK (Kelipatan Persekutuan Terkecil).',
    exampleProblem:
      'Urutkan pecahan 1/2, 2/5, 3/4, dan 1/3 dari yang terkecil! KPK dari 2, 5, 4, dan 3 adalah 60.',
    keyRule: 'Setelah penyebut sama, bandingkan langsung nilai pembilangnya untuk mengurutkan dari terkecil atau terbesar.',
  },
  {
    id: 'p3',
    meeting: 'Pertemuan 3',
    tp: 'TP 5.3.2 (Bagian 1)',
    title: 'Penjumlahan Pecahan Biasa',
    summary:
      'Pada penjumlahan pecahan berpenyebut sama, jumlahkan pembilangnya dan penyebutnya tetap. Jika penyebut berbeda, samakan penyebut menggunakan KPK terlebih dahulu.',
    exampleProblem:
      'Ibu membeli 1/4 kg gula, kemudian membeli lagi 2/4 kg gula. Total gula seluruhnya adalah 3/4 kg.',
    keyRule: 'a/c + b/c = (a + b)/c. Untuk penyebut berbeda, ubah ke KPK sebelum menjumlahkan pembilang.',
  },
  {
    id: 'p4',
    meeting: 'Pertemuan 4',
    tp: 'TP 5.3.2 (Bagian 2)',
    title: 'Penjumlahan Pecahan Campuran',
    summary:
      'Pecahan campuran seperti 1 1/2 dapat diubah menjadi pecahan biasa (3/2) terlebih dahulu, lalu disamakan penyebutnya menggunakan KPK sebelum dijumlahkan.',
    exampleProblem:
      'Ibu memiliki 1 1/2 kg tepung dan membeli lagi 2/3 kg. Totalnya: 3/2 + 2/3 = 9/6 + 4/6 = 13/6 = 2 1/6 kg.',
    keyRule: 'Ubahlah pecahan campuran a b/c menjadi (a × c + b)/c agar perhitungan lebih teliti.',
  },
  {
    id: 'p5',
    meeting: 'Pertemuan 5',
    tp: 'TP 5.3.3',
    title: 'Pengurangan Pecahan & Peminjaman',
    summary:
      'Langkah pengurangan sama seperti penjumlahan: samakan penyebut dengan KPK lalu kurangkan pembilangnya. Pada pecahan campuran, lakukan peminjaman nilai 1 dari bilangan bulat jika pembilang yang dikurangi kurang dari pengurangnya.',
    exampleProblem:
      'Ibu memiliki 2 1/4 kg beras, digunakan 3/4 kg untuk memasak. Karena 1/4 < 3/4, pinjam 1 menjadi 1 5/4 - 3/4 = 1 2/4 = 1 1/2 kg.',
    keyRule: '1 bilangan bulat sama dengan penyebut/penyebut (contoh: 1 = 4/4), sehingga 2 1/4 = 1 + 4/4 + 1/4 = 1 5/4.',
  },
];

export const QUIZ_PACKS: QuizPack[] = [
  {
    id: 'asesmen-awal',
    title: 'Asesmen Awal (Diagnostik)',
    subtitle: 'Mengukur kesiapan konsep dasar pecahan serta prasyarat KPK dan FPB dari Bab 2.',
    tpLabel: 'Lampiran 1 Modul · 5 Soal',
    durationMinutes: 5,
    questions: [
      {
        id: 'aw-1',
        type: 'shade',
        topicTag: 'Konsep Pecahan',
        prompt: 'Arsirlah gambar persegi panjang berikut agar menunjukkan pecahan 1/4!',
        hint: 'Klik 1 bagian dari 4 bagian sama besar.',
        targetFraction: { num: 1, den: 4, shape: 'rect' },
        explanation:
          'Pecahan 1/4 berarti 1 bagian yang diarsir dari total 4 bagian sama besar (pembilang = 1, penyebut = 4).',
      },
      {
        id: 'aw-2',
        type: 'compare',
        topicTag: 'Perbandingan Dasar',
        prompt: 'Manakah perbandingan yang tepat antara 1/2 dan 1/3?',
        hint: 'Bayangkan sebuah kue dibagi untuk 2 orang dibandingkan dibagi untuk 3 orang.',
        comparePair: {
          a: { num: 1, den: 2, label: 'Kue A (1/2)' },
          b: { num: 1, den: 3, label: 'Kue B (1/3)' },
          answer: '>',
        },
        explanation:
          '1/2 lebih besar dari 1/3 (1/2 > 1/3), karena pada pembilang yang sama, semakin kecil penyebut maka semakin besar nilai tiap bagiannya.',
      },
      {
        id: 'aw-3',
        type: 'mcq',
        topicTag: 'Prasyarat KPK',
        prompt: 'Tentukan KPK (Kelipatan Persekutuan Terkecil) dari 4 dan 6!',
        options: ['8', '10', '12', '24'],
        correctIndex: 2,
        explanation:
          'Kelipatan 4: 4, 8, 12, 16... Kelipatan 6: 6, 12, 18... Kelipatan persekutuan terkecilnya adalah 12.',
      },
      {
        id: 'aw-4',
        type: 'mcq',
        topicTag: 'Prasyarat FPB',
        prompt: 'Tentukan FPB (Faktor Persekutuan Terbesar) dari 8 dan 12!',
        options: ['2', '4', '6', '8'],
        correctIndex: 1,
        explanation:
          'Faktor 8 adalah 1, 2, 4, 8. Faktor 12 adalah 1, 2, 3, 4, 6, 12. Faktor persekutuan terbesarnya adalah 4.',
      },
      {
        id: 'aw-5',
        type: 'mcq',
        topicTag: 'Pecahan Sehari-hari',
        prompt:
          'Siti memotong sebuah roti tawar menjadi 2 bagian sama besar lalu memakan 1 bagiannya. Pecahan yang menyatakan bagian roti yang dimakan Siti adalah...',
        options: ['1/2', '2/1', '1/3', '2/4'],
        correctIndex: 0,
        visualPair: { a: { num: 1, den: 2, label: 'Roti Siti' }, shape: 'rect' },
        explanation:
          '1 bagian yang dimakan dari 2 potong roti sama besar dilambangkan sebagai pecahan 1/2.',
      },
    ],
  },
  {
    id: 'kuis-perbandingan',
    title: 'Kuis Perbandingan & Urutan',
    subtitle: 'Membandingkan arsir bangun datar dan mengurutkan pecahan menggunakan KPK.',
    tpLabel: 'TP 5.3.1 · 6 Soal',
    durationMinutes: 8,
    questions: [
      {
        id: 'kp-1',
        type: 'compare',
        topicTag: 'Masalah Pizza',
        prompt:
          'Andi mendapat 2/3 bagian pizza, sedangkan Budi mendapat 3/4 bagian pizza yang sama besar. Bandingkan bagian Andi dan Budi!',
        hint: 'Samakan penyebut 3 dan 4 ke KPK = 12 untuk memastikan bagian siapa yang lebih besar.',
        comparePair: {
          a: { num: 2, den: 3, label: 'Pizza Andi' },
          b: { num: 3, den: 4, label: 'Pizza Budi' },
          answer: '<',
        },
        explanation:
          'KPK dari 3 dan 4 adalah 12. 2/3 = 8/12 sedangkan 3/4 = 9/12. Karena 8/12 < 9/12, maka 2/3 < 3/4 (bagian Budi lebih banyak).',
      },
      {
        id: 'kp-2',
        type: 'shade',
        topicTag: 'LKM Pertemuan 1',
        prompt: 'Arsirlah bangun datar persegi panjang ini sesuai nilai pecahan 3/5!',
        hint: 'Klik 3 kotak dari 5 kotak yang tersedia.',
        targetFraction: { num: 3, den: 5, shape: 'rect' },
        explanation:
          'Pecahan 3/5 artinya 3 bagian yang diarsir dari keseluruhan 5 bagian yang sama besar.',
      },
      {
        id: 'kp-3',
        type: 'compare',
        topicTag: 'LKM Pertemuan 1',
        prompt: 'Berdasarkan LKM Pertemuan 1, bandingkan pecahan 1/3 dan 3/5!',
        comparePair: {
          a: { num: 1, den: 3, label: 'Pecahan 1/3' },
          b: { num: 3, den: 5, label: 'Pecahan 3/5' },
          answer: '<',
        },
        explanation:
          'KPK dari 3 dan 5 adalah 15. 1/3 = 5/15 dan 3/5 = 9/15. Terlihat jelas bahwa 1/3 < 3/5.',
      },
      {
        id: 'kp-4',
        type: 'mcq',
        topicTag: 'Asesmen Formatif',
        prompt: 'Bandingkan pecahan 3/5 dan 2/3! Manakah pernyataan yang benar?',
        options: [
          '3/5 lebih besar dari 2/3',
          '2/3 lebih besar dari 3/5',
          '3/5 sama besar dengan 2/3',
          'Tidak dapat dibandingkan',
        ],
        correctIndex: 1,
        visualPair: {
          a: { num: 3, den: 5, label: '3/5' },
          b: { num: 2, den: 3, label: '2/3' },
          shape: 'circle',
        },
        explanation:
          'Samakan penyebut ke KPK(5, 3) = 15. 3/5 = 9/15 dan 2/3 = 10/15. Jadi 2/3 lebih besar dari 3/5.',
      },
      {
        id: 'kp-5',
        type: 'order',
        topicTag: 'LKM Pertemuan 2',
        prompt: 'Urutkan kartu pecahan berikut dari yang TERKECIL ke TERBESAR!',
        hint: 'Gunakan KPK dari 2, 5, 4, dan 3 yaitu 60.',
        orderTask: {
          direction: 'asc',
          fractions: [
            { num: 1, den: 2 },
            { num: 2, den: 5 },
            { num: 3, den: 4 },
            { num: 1, den: 3 },
          ],
        },
        explanation:
          'Dengan KPK = 60: 1/3 = 20/60, 2/5 = 24/60, 1/2 = 30/60, 3/4 = 45/60. Urutan dari terkecil: 1/3, 2/5, 1/2, 3/4.',
      },
      {
        id: 'kp-6',
        type: 'order',
        topicTag: 'Asesmen Formatif',
        prompt: 'Urutkan pecahan berikut dari yang TERKECIL ke TERBESAR!',
        hint: 'KPK dari 2, 8, 6, dan 3 adalah 24.',
        orderTask: {
          direction: 'asc',
          fractions: [
            { num: 1, den: 2 },
            { num: 3, den: 8 },
            { num: 5, den: 6 },
            { num: 2, den: 3 },
          ],
        },
        explanation:
          'Dengan KPK = 24: 3/8 = 9/24, 1/2 = 12/24, 2/3 = 16/24, 5/6 = 20/24. Urutan dari terkecil: 3/8, 1/2, 2/3, 5/6.',
      },
    ],
  },
  {
    id: 'kuis-operasi',
    title: 'Misi Penjumlahan & Pengurangan',
    subtitle: 'Operasi pecahan penyebut sama, penyebut berbeda (KPK), dan pecahan campuran.',
    tpLabel: 'TP 5.3.2 & 5.3.3 · 6 Soal',
    durationMinutes: 10,
    questions: [
      {
        id: 'ko-1',
        type: 'mcq',
        topicTag: 'LKM Pertemuan 3',
        prompt: 'Hitunglah hasil penjumlahan pecahan berpenyebut sama: 2/6 + 3/6 = ...',
        options: ['5/12', '5/6', '6/6', '1/6'],
        correctIndex: 1,
        explanation:
          'Karena penyebut sudah sama (6), langsung jumlahkan pembilangnya: 2/6 + 3/6 = (2+3)/6 = 5/6.',
      },
      {
        id: 'ko-2',
        type: 'mcq',
        topicTag: 'Asesmen Formatif',
        prompt: 'Hitunglah hasil penjumlahan pecahan berpenyebut berbeda: 2/5 + 1/4 = ...',
        options: ['3/9', '3/20', '13/20', '9/20'],
        correctIndex: 2,
        explanation:
          'KPK dari 5 dan 4 adalah 20. Maka 2/5 = 8/20 dan 1/4 = 5/20. Hasilnya 8/20 + 5/20 = 13/20.',
      },
      {
        id: 'ko-3',
        type: 'mcq',
        topicTag: 'LKM Pertemuan 4',
        prompt:
          'Jarak rumah Dina ke sekolah 1 1/4 km, dan dari sekolah ke perpustakaan 2/3 km. Berapa total jarak yang ditempuh Dina?',
        options: ['1 3/7 km', '1 11/12 km', '2 1/12 km', '1 5/12 km'],
        correctIndex: 1,
        explanation:
          '1 1/4 = 5/4. Samakan penyebut ke KPK(4,3) = 12: 5/4 = 15/12 dan 2/3 = 8/12. Total = 23/12 = 1 11/12 km.',
      },
      {
        id: 'ko-4',
        type: 'mcq',
        topicTag: 'LKM Pertemuan 4',
        prompt:
          'Seorang tukang kayu memerlukan 2 1/2 meter kayu untuk satu bagian dan 1 3/4 meter untuk bagian lain. Berapa total kayu yang diperlukan?',
        options: ['3 1/4 meter', '4 1/4 meter', '3 3/4 meter', '4 1/2 meter'],
        correctIndex: 1,
        explanation:
          '2 1/2 = 5/2 = 10/4. 1 3/4 = 7/4. Totalnya 10/4 + 7/4 = 17/4 = 4 1/4 meter.',
      },
      {
        id: 'ko-5',
        type: 'mcq',
        topicTag: 'Asesmen Formatif',
        prompt: 'Hitunglah hasil pengurangan pecahan berikut: 5/6 - 1/3 = ...',
        options: ['4/3', '1/2', '2/3', '1/6'],
        correctIndex: 1,
        explanation:
          'KPK dari 6 dan 3 adalah 6. 1/3 = 2/6. Maka 5/6 - 2/6 = 3/6 = 1/2.',
      },
      {
        id: 'ko-6',
        type: 'mcq',
        topicTag: 'LKM Pertemuan 5',
        prompt:
          'Ibu memiliki 2 1/4 kg beras, digunakan 3/4 kg untuk memasak. Berapa sisa beras ibu sekarang?',
        options: ['1 1/2 kg', '1 1/4 kg', '2 1/2 kg', '1 3/4 kg'],
        correctIndex: 0,
        explanation:
          '2 1/4 = 9/4. Dikurangi 3/4 menjadi 9/4 - 3/4 = 6/4 = 1 2/4 = 1 1/2 kg.',
      },
    ],
  },
  {
    id: 'sumatif-bab3',
    title: 'Asesmen Sumatif Bab 3',
    subtitle: 'Evaluasi akhir lengkap mencakup TP 5.3.1, TP 5.3.2, dan TP 5.3.3.',
    tpLabel: 'Evaluasi Akhir · 8 Soal',
    durationMinutes: 12,
    questions: [
      {
        id: 'sum-1',
        type: 'shade',
        topicTag: 'Visual Pecahan',
        prompt: 'Arsirlah gambar lingkaran pizza berikut untuk menunjukkan pecahan 2/3!',
        hint: 'Klik 2 potongan dari 3 potongan yang tersedia.',
        targetFraction: { num: 2, den: 3, shape: 'circle' },
        explanation:
          '2/3 berarti 2 potongan pizza yang diarsir dari keseluruhan 3 potongan sama besar.',
      },
      {
        id: 'sum-2',
        type: 'compare',
        topicTag: 'Perbandingan',
        prompt: 'Bandingkan pecahan 2/4 dan 3/5 dengan memilih tanda perbandingan yang benar!',
        comparePair: {
          a: { num: 2, den: 4, label: 'Pecahan 2/4' },
          b: { num: 3, den: 5, label: 'Pecahan 3/5' },
          answer: '<',
        },
        explanation:
          'KPK(4, 5) = 20. 2/4 = 10/20 dan 3/5 = 12/20. Karena 10/20 < 12/20, maka 2/4 < 3/5.',
      },
      {
        id: 'sum-3',
        type: 'order',
        topicTag: 'Mengurutkan KPK',
        prompt: 'Urutkan pecahan berikut dari yang TERBESAR ke TERKECIL!',
        hint: 'Samakan penyebut ke KPK = 12.',
        orderTask: {
          direction: 'desc',
          fractions: [
            { num: 1, den: 2 },
            { num: 3, den: 4 },
            { num: 1, den: 3 },
            { num: 5, den: 6 },
          ],
        },
        explanation:
          'KPK = 12: 5/6 = 10/12, 3/4 = 9/12, 1/2 = 6/12, 1/3 = 4/12. Urutan dari terbesar: 5/6, 3/4, 1/2, 1/3.',
      },
      {
        id: 'sum-4',
        type: 'mcq',
        topicTag: 'Takaran Air',
        prompt:
          'Dua gelas masing-masing berisi 1/4 bagian air dan 2/4 bagian air. Jika dituang menjadi satu, berapa bagian air dalam gelas besar?',
        options: ['3/8 bagian', '3/4 bagian', '1/2 bagian', '2/4 bagian'],
        correctIndex: 1,
        visualPair: {
          a: { num: 1, den: 4, label: 'Gelas 1' },
          b: { num: 2, den: 4, label: 'Gelas 2' },
          shape: 'cup',
        },
        explanation: '1/4 + 2/4 = 3/4 bagian air dalam gelas besar.',
      },
      {
        id: 'sum-5',
        type: 'mcq',
        topicTag: 'Resep Tepung',
        prompt:
          'Ibu memiliki 1 1/2 kg tepung, kemudian membeli lagi 2/3 kg. Berapa kg total tepung ibu sekarang?',
        options: ['1 3/5 kg', '2 1/6 kg', '2 1/3 kg', '1 5/6 kg'],
        correctIndex: 1,
        explanation:
          '1 1/2 + 2/3 = 3/2 + 2/3 = 9/6 + 4/6 = 13/6 = 2 1/6 kg.',
      },
      {
        id: 'sum-6',
        type: 'mcq',
        topicTag: 'Penjumlahan KPK',
        prompt: 'Hasil paling sederhana dari 1/3 + 1/4 adalah...',
        options: ['2/7', '7/12', '5/12', '1/12'],
        correctIndex: 1,
        explanation:
          'KPK dari 3 dan 4 adalah 12. 1/3 = 4/12 dan 1/4 = 3/12. Maka 4/12 + 3/12 = 7/12.',
      },
      {
        id: 'sum-7',
        type: 'mcq',
        topicTag: 'Penjumlahan KPK',
        prompt: 'Hitunglah hasil penjumlahan berikut: 2/5 + 3/10 = ...',
        options: ['5/15', '5/10', '7/10', '9/10'],
        correctIndex: 2,
        explanation:
          'KPK dari 5 dan 10 adalah 10. 2/5 = 4/10, sehingga 4/10 + 3/10 = 7/10.',
      },
      {
        id: 'sum-8',
        type: 'mcq',
        topicTag: 'Pengurangan Pecahan',
        prompt: 'Hitunglah hasil pengurangan paling sederhana: 3/4 - 1/3 = ...',
        options: ['2/1', '5/12', '2/12', '7/12'],
        correctIndex: 1,
        explanation:
          'KPK dari 4 dan 3 adalah 12. 3/4 = 9/12 dan 1/3 = 4/12. Jadi 9/12 - 4/12 = 5/12.',
      },
    ],
  },
];

export const BADGES: BadgeDef[] = [
  {
    id: 'juara-1',
    name: 'Mahkota Juara 1',
    description: 'Penghargaan tertinggi bagi siswa peringkat pertama di papan skor kelas.',
    criteria: 'Peringkat #1 di Leaderboard Kelas',
    tier: 'gold',
  },
  {
    id: 'podium-top3',
    name: 'Bintang Podium',
    description: 'Menunjukkan konsistensi belajar luar biasa hingga masuk 3 besar kelas.',
    criteria: 'Masuk 3 Besar Leaderboard',
    tier: 'silver',
  },
  {
    id: 'nilai-sempurna',
    name: 'Skor Sempurna 100',
    description: 'Ketelitian tingkat tinggi tanpa satu pun jawaban keliru dalam satu paket kuis.',
    criteria: 'Raih nilai 100 pada kuis mana saja',
    tier: 'gold',
  },
  {
    id: 'penjelajah-visual',
    name: 'Seniman Pecahan',
    description: 'Aktif mengarsir bangun datar dan membandingkan pecahan di Eksplorasi Visual.',
    criteria: 'Gunakan Eksplorasi Visual & bandingkan pecahan',
    tier: 'bronze',
  },
  {
    id: 'ahli-kpk',
    name: 'Master KPK & Urutan',
    description: 'Terampil menyamakan penyebut dengan KPK dan mengurutkan kartu pecahan.',
    criteria: 'Skor minimal 80 di Kuis Perbandingan & Urutan',
    tier: 'silver',
  },
  {
    id: 'kombo-5',
    name: 'Api Semangat 5x',
    description: 'Fokus penuh menjawab 5 soal berturut-turut dengan tepat.',
    criteria: 'Capai streak 5 jawaban benar beruntun',
    tier: 'special',
  },
  {
    id: 'penakluk-bab3',
    name: 'Juara Sumatif Bab 3',
    description: 'Berhasil menuntaskan seluruh Asesmen Sumatif Akhir Bab 3 Bilangan Pecahan.',
    criteria: 'Selesaikan Asesmen Sumatif Bab 3 (Skor ≥ 75)',
    tier: 'gold',
  },
];

export const INITIAL_STUDENTS: StudentEntry[] = [
  {
    id: 's-1',
    name: 'Siti Rahma',
    avatarColor: '#0284c7',
    totalPoints: 1450,
    bestQuizScore: 100,
    quizzesCompleted: 3,
    bestStreak: 6,
    badges: ['juara-1', 'podium-top3', 'nilai-sempurna', 'ahli-kpk', 'kombo-5'],
  },
  {
    id: 's-2',
    name: 'Andi Pratama',
    avatarColor: '#059669',
    totalPoints: 1220,
    bestQuizScore: 90,
    quizzesCompleted: 3,
    bestStreak: 5,
    badges: ['podium-top3', 'ahli-kpk', 'kombo-5'],
  },
  {
    id: 's-3',
    name: 'Budi Santoso',
    avatarColor: '#d97706',
    totalPoints: 980,
    bestQuizScore: 85,
    quizzesCompleted: 2,
    bestStreak: 4,
    badges: ['podium-top3', 'penjelajah-visual'],
  },
  {
    id: 's-4',
    name: 'Dina Lestari',
    avatarColor: '#7c3aed',
    totalPoints: 760,
    bestQuizScore: 80,
    quizzesCompleted: 2,
    bestStreak: 3,
    badges: ['penjelajah-visual', 'ahli-kpk'],
  },
  {
    id: 's-5',
    name: 'Rizky Ramadhan',
    avatarColor: '#db2777',
    totalPoints: 540,
    bestQuizScore: 75,
    quizzesCompleted: 1,
    bestStreak: 3,
    badges: ['penjelajah-visual'],
  },
];
