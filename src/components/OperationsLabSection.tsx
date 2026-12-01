import React, { useState } from 'react';
import {
  ArrowDownUp,
  Calculator,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  formatMixedLabel,
  lcm,
  lcmArray,
  simplify,
  toImproper,
} from '../utils/math';
import { sound } from '../utils/sound';
import { FractionShape } from './FractionShape';

interface OperationsLabSectionProps {
  onEarnPracticePoints: (points: number) => void;
}

interface SortChallenge {
  id: string;
  label: string;
  items: { num: number; den: number }[];
}

const SORT_CHALLENGES: SortChallenge[] = [
  {
    id: 'p2',
    label: 'Pertemuan 2 (1/2, 2/5, 3/4, 1/3)',
    items: [
      { num: 1, den: 2 },
      { num: 2, den: 5 },
      { num: 3, den: 4 },
      { num: 1, den: 3 },
    ],
  },
  {
    id: 'formatif',
    label: 'Formatif (1/2, 3/8, 5/6, 2/3)',
    items: [
      { num: 1, den: 2 },
      { num: 3, den: 8 },
      { num: 5, den: 6 },
      { num: 2, den: 3 },
    ],
  },
  {
    id: 'pengayaan',
    label: 'Pengayaan (3/4, 5/8, 2/5, 7/10)',
    items: [
      { num: 3, den: 4 },
      { num: 5, den: 8 },
      { num: 2, den: 5 },
      { num: 7, den: 10 },
    ],
  },
];

interface OperationPreset {
  id: string;
  label: string;
  op: '+' | '-';
  w1: number;
  n1: number;
  d1: number;
  w2: number;
  n2: number;
  d2: number;
  story: string;
}

const OP_PRESETS: OperationPreset[] = [
  {
    id: 'air',
    label: 'Gelas Air (1/4 + 2/4)',
    op: '+',
    w1: 0,
    n1: 1,
    d1: 4,
    w2: 0,
    n2: 2,
    d2: 4,
    story: 'Dua gelas berisi 1/4 dan 2/4 bagian air dituang menjadi satu.',
  },
  {
    id: 'tepung',
    label: 'Tepung Ibu (1 1/2 + 2/3)',
    op: '+',
    w1: 1,
    n1: 1,
    d1: 2,
    w2: 0,
    n2: 2,
    d2: 3,
    story: 'Ibu memiliki 1 1/2 kg tepung, kemudian membeli lagi 2/3 kg.',
  },
  {
    id: 'dina',
    label: 'Jarak Dina (1 1/4 + 2/3)',
    op: '+',
    w1: 1,
    n1: 1,
    d1: 4,
    w2: 0,
    n2: 2,
    d2: 3,
    story: 'Jarak rumah Dina ke sekolah 1 1/4 km, ke perpustakaan 2/3 km.',
  },
  {
    id: 'beras',
    label: 'Beras Ibu (2 1/4 − 3/4)',
    op: '-',
    w1: 2,
    n1: 1,
    d1: 4,
    w2: 0,
    n2: 3,
    d2: 4,
    story: 'Ibu memiliki 2 1/4 kg beras, digunakan 3/4 kg untuk memasak.',
  },
  {
    id: 'kurang-kpk',
    label: 'Formatif (5/6 − 1/3)',
    op: '-',
    w1: 0,
    n1: 5,
    d1: 6,
    w2: 0,
    n2: 1,
    d2: 3,
    story: 'Pengurangan pecahan penyebut berbeda dengan menyamakan KPK.',
  },
];

export const OperationsLabSection: React.FC<OperationsLabSectionProps> = ({
  onEarnPracticePoints,
}) => {
  const [labTab, setLabTab] = useState<'order' | 'calc'>('order');

  // Ordering state
  const [challengeId, setChallengeId] = useState<string>('p2');
  const [direction, setDirection] = useState<'asc' | 'desc'>('asc');
  const [revealKpk, setRevealKpk] = useState<boolean>(false);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [orderChecked, setOrderChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Calculator state
  const [op, setOp] = useState<'+' | '-'>('+');
  const [w1, setW1] = useState<number>(1);
  const [n1, setN1] = useState<number>(1);
  const [d1, setD1] = useState<number>(2);
  const [w2, setW2] = useState<number>(0);
  const [n2, setN2] = useState<number>(2);
  const [d2, setD2] = useState<number>(3);
  const [storyText, setStoryText] = useState<string>(OP_PRESETS[1].story);

  const currentChallenge =
    SORT_CHALLENGES.find((c) => c.id === challengeId) ?? SORT_CHALLENGES[0];
  const sortKpk = lcmArray(currentChallenge.items.map((x) => x.den));

  const handleSelectChallenge = (c: SortChallenge) => {
    sound.playClick();
    setChallengeId(c.id);
    setPickedIndices([]);
    setOrderChecked('idle');
  };

  const handlePickCard = (idx: number) => {
    if (orderChecked === 'correct') return;
    if (pickedIndices.includes(idx)) {
      sound.playClick();
      setPickedIndices(pickedIndices.filter((i) => i !== idx));
      setOrderChecked('idle');
      return;
    }
    const next = [...pickedIndices, idx];
    sound.playShade(next.length);
    setPickedIndices(next);
    setOrderChecked('idle');

    if (next.length === currentChallenge.items.length) {
      const values = next.map((i) => {
        const item = currentChallenge.items[i];
        return item.num / item.den;
      });
      const isValid = values.every((v, i) => {
        if (i === 0) return true;
        return direction === 'asc' ? values[i - 1] <= v : values[i - 1] >= v;
      });
      if (isValid) {
        sound.playCorrect(2);
        setOrderChecked('correct');
        onEarnPracticePoints(25);
      } else {
        sound.playWrong();
        setOrderChecked('wrong');
      }
    }
  };

  // Calculations for Lab Hitung
  const imp1 = toImproper({ whole: w1, num: n1, den: d1 });
  const imp2 = toImproper({ whole: w2, num: n2, den: d2 });
  const calcKpk = lcm(imp1.den, imp2.den);
  const scaledN1 = imp1.num * (calcKpk / imp1.den);
  const scaledN2 = imp2.num * (calcKpk / imp2.den);

  const isNegativeWarning = op === '-' && scaledN1 < scaledN2;
  const rawResNum = op === '+' ? scaledN1 + scaledN2 : Math.max(0, scaledN1 - scaledN2);
  const simplifiedRes = simplify(rawResNum, calcKpk);
  const finalLabel = formatMixedLabel(rawResNum, calcKpk);

  const applyOpPreset = (preset: OperationPreset) => {
    sound.playStep();
    setOp(preset.op);
    setW1(preset.w1);
    setN1(preset.n1);
    setD1(preset.d1);
    setW2(preset.w2);
    setN2(preset.n2);
    setD2(preset.d2);
    setStoryText(preset.story);
  };

  const speakCalculation = () => {
    if (isNegativeWarning) {
      sound.speakText('Pecahan pertama kurang dari pecahan kedua. Tukar nilainya agar hasil pengurangan positif.');
      return;
    }
    const opWord = op === '+' ? 'ditambah' : 'dikurangi';
    const f1Text = w1 > 0 ? `${w1} ${n1} per ${d1}` : `${n1} per ${d1}`;
    const f2Text = w2 > 0 ? `${w2} ${n2} per ${d2}` : `${n2} per ${d2}`;
    sound.speakText(
      `${f1Text} ${opWord} ${f2Text}. Samakan penyebut ke KPK ${calcKpk} menjadi ${scaledN1} per ${calcKpk} ${opWord} ${scaledN2} per ${calcKpk}, hasilnya ${finalLabel}.`
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-sky-700">
            Pertemuan 2 hingga 5 · Strategi KPK & Operasi Hitung
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Lab Mengurutkan & Menghitung Pecahan
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Latih kemampuan menyamakan penyebut menggunakan KPK untuk mengurutkan kartu pecahan serta memvisualisasikan penjumlahan dan pengurangan.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-xl self-start md:self-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setLabTab('order');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              labTab === 'order'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowDownUp size={15} />
            <span>Urutkan Kartu KPK</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setLabTab('calc');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              labTab === 'calc'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calculator size={15} />
            <span>Hitung + / − Visual</span>
          </button>
        </div>
      </div>

      {labTab === 'order' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Card Ordering Stage */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {SORT_CHALLENGES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectChallenge(c)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      challengeId === c.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setDirection('asc');
                    setPickedIndices([]);
                    setOrderChecked('idle');
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    direction === 'asc'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Terkecil → Terbesar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setDirection('desc');
                    setPickedIndices([]);
                    setOrderChecked('idle');
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    direction === 'desc'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Terbesar → Terkecil
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-sm text-slate-700 font-medium">
                Klik keempat kartu pecahan di bawah sesuai urutan dari yang{' '}
                <strong className="text-slate-900">
                  {direction === 'asc' ? 'TERKECIL ke TERBESAR' : 'TERBESAR ke TERKECIL'}
                </strong>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  sound.playStep();
                  setRevealKpk((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  revealKpk
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-sky-700 border-sky-200 hover:bg-sky-50'
                }`}
              >
                <Sparkles size={14} />
                <span>{revealKpk ? `KPK = ${sortKpk} Ditampilkan` : `Samakan Penyebut (KPK = ${sortKpk})`}</span>
              </button>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {currentChallenge.items.map((item, idx) => {
                const pickOrder = pickedIndices.indexOf(idx);
                const isPicked = pickOrder !== -1;
                const kpkNum = item.num * (sortKpk / item.den);
                const pct = Math.round((item.num / item.den) * 100);

                return (
                  <button
                    key={`${challengeId}-${idx}`}
                    type="button"
                    onClick={() => handlePickCard(idx)}
                    className={`relative flex flex-col items-center gap-3 p-4 rounded-xl border text-center transition-all cursor-pointer ${
                      isPicked
                        ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-200'
                        : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="h-6 flex items-center justify-center">
                      {isPicked ? (
                        <span className="text-xs font-bold text-sky-700">
                          Urutan #{pickOrder + 1}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Ketuk kartu</span>
                      )}
                    </div>

                    <div className="flex flex-col items-center font-mono tabular-nums leading-none">
                      <span className="text-3xl font-bold text-slate-900">{item.num}</span>
                      <span className="w-10 h-0.5 bg-slate-800 my-1.5" />
                      <span className="text-3xl font-bold text-slate-900">{item.den}</span>
                    </div>

                    {revealKpk && (
                      <div className="w-full space-y-1.5 pt-2 border-t border-slate-100">
                        <div className="text-xs font-mono font-bold text-sky-700 tabular-nums">
                          = {kpkNum}/{sortKpk}
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sky-600 rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Order Tray & Feedback */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-slate-500 font-medium">Pilihanmu:</span>
                {pickedIndices.length === 0 ? (
                  <span className="text-slate-400 italic">Belum ada kartu dipilih</span>
                ) : (
                  pickedIndices.map((idx, pos) => {
                    const f = currentChallenge.items[idx];
                    return (
                      <React.Fragment key={idx}>
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          {f.num}/{f.den}
                        </span>
                        {pos < pickedIndices.length - 1 && (
                          <span className="text-slate-400 font-mono">
                            {direction === 'asc' ? '<' : '>'}
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setPickedIndices([]);
                  setOrderChecked('idle');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg self-start cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>Ulangi Urutan</span>
              </button>
            </div>

            {orderChecked === 'correct' && (
              <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                  <div className="text-sm font-semibold">
                    Tepat Sekali! Urutan pecahan sudah benar (+25 poin latihan ditambahkan).
                  </div>
                </div>
              </div>
            )}

            {orderChecked === 'wrong' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                Urutannya belum tepat. Coba klik tombol <strong>Samakan Penyebut (KPK)</strong> di atas lalu bandingkan pembilangnya!
              </div>
            )}
          </div>

          {/* Right Guide */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Langkah Cepat KPK</h2>
              <button
                type="button"
                onClick={() =>
                  sound.speakText(
                    `Langkah mengurutkan pecahan: pertama tentukan KPK dari semua penyebut, misalnya untuk soal ini KPK-nya adalah ${sortKpk}. Kedua, ubah pembilang sesuai kelipatan penyebut. Ketiga, urutkan berdasarkan nilai pembilang yang baru.`
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 cursor-pointer"
              >
                <Volume2 size={15} />
                <span>Dengar</span>
              </button>
            </div>
            <ol className="space-y-3 text-sm text-slate-600 list-decimal list-inside">
              <li>
                Cari <strong>KPK</strong> dari seluruh penyebut pecahan (contoh saat ini: KPK ={' '}
                <strong className="font-mono text-slate-900 tabular-nums">{sortKpk}</strong>).
              </li>
              <li>
                Kalikan pembilang dan penyebut masing-masing pecahan agar penyebutnya sama menjadi{' '}
                <span className="font-mono font-semibold text-slate-800">{sortKpk}</span>.
              </li>
              <li>
                Bandingkan pembilang barunya untuk mengurutkan dari terkecil atau terbesar.
              </li>
            </ol>
          </div>
        </div>
      ) : (
        /* Lab Hitung Penjumlahan & Pengurangan Visual */
        <div className="space-y-6">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {OP_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyOpPreset(p)}
                className="px-3.5 py-2 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Visual Stage */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <p className="text-sm text-slate-600 font-medium">{storyText}</p>
                <button
                  type="button"
                  onClick={speakCalculation}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg shrink-0 cursor-pointer"
                >
                  <Volume2 size={14} />
                  <span>Bacakan Langkah</span>
                </button>
              </div>

              {/* Expression & Result */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-4 text-center py-2">
                <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-100 flex flex-col items-center gap-2">
                  <span className="text-xs font-semibold text-sky-800">Bilangan 1</span>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {w1 > 0 ? `${w1} ` : ''}
                    {n1}/{d1}
                  </div>
                  {w1 === 0 && (
                    <FractionShape num={n1} den={d1} shape="rect" color="sky" size={140} />
                  )}
                </div>

                <div className="text-2xl font-mono font-bold text-slate-800">{op}</div>

                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-100 flex flex-col items-center gap-2">
                  <span className="text-xs font-semibold text-amber-800">Bilangan 2</span>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {w2 > 0 ? `${w2} ` : ''}
                    {n2}/{d2}
                  </div>
                  {w2 === 0 && (
                    <FractionShape num={n2} den={d2} shape="rect" color="amber" size={140} />
                  )}
                </div>

                <div className="text-2xl font-mono font-bold text-slate-800">=</div>

                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col items-center gap-2">
                  <span className="text-xs font-semibold text-emerald-800">Hasil Akhir</span>
                  <div className="font-mono text-2xl font-bold text-emerald-800 tabular-nums">
                    {isNegativeWarning ? 'Negatif' : finalLabel}
                  </div>
                  <span className="text-xs text-emerald-700 font-mono tabular-nums">
                    {isNegativeWarning
                      ? 'Ubah nilai 1 > nilai 2'
                      : `(${simplifiedRes.num}/${simplifiedRes.den})`}
                  </span>
                </div>
              </div>

              {/* 3-Step Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Langkah Penyelesaian Bertahap
                </h3>
                {isNegativeWarning ? (
                  <p className="text-sm text-rose-700">
                    Nilai pertama kurang dari pengurangnya. Pada materi kelas 5 SD, pastikan bilangan pertama lebih besar atau sama dengan bilangan kedua.
                  </p>
                ) : (
                  <div className="space-y-2 text-sm text-slate-700">
                    {(w1 > 0 || w2 > 0) && (
                      <div className="bg-white border border-slate-200 rounded-lg p-3 font-mono text-xs sm:text-sm tabular-nums">
                        <span className="font-sans text-slate-500 block mb-0.5">
                          1. Ubah pecahan campuran menjadi pecahan biasa:
                        </span>
                        {imp1.num}/{imp1.den} {op} {imp2.num}/{imp2.den}
                      </div>
                    )}
                    <div className="bg-white border border-slate-200 rounded-lg p-3 font-mono text-xs sm:text-sm tabular-nums">
                      <span className="font-sans text-slate-500 block mb-0.5">
                        {w1 > 0 || w2 > 0 ? '2.' : '1.'} Samakan penyebut dengan KPK({imp1.den},{' '}
                        {imp2.den}) = {calcKpk}:
                      </span>
                      {scaledN1}/{calcKpk} {op} {scaledN2}/{calcKpk} = {rawResNum}/{calcKpk}
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-3 font-mono text-xs sm:text-sm tabular-nums">
                      <span className="font-sans text-slate-500 block mb-0.5">
                        {w1 > 0 || w2 > 0 ? '3.' : '2.'} Sederhanakan / ubah ke pecahan campuran:
                      </span>
                      {rawResNum}/{calcKpk} = <strong className="text-emerald-700">{finalLabel}</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Controls */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Ubah Angka Sendiri</h2>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setOp('+');
                    }}
                    className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer ${
                      op === '+' ? 'bg-sky-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    + Tambah
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setOp('-');
                    }}
                    className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer ${
                      op === '-' ? 'bg-amber-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    − Kurang
                  </button>
                </div>
              </div>

              {/* Input Group 1 */}
              <div className="p-4 rounded-xl bg-sky-50/50 border border-sky-100 space-y-3">
                <div className="text-xs font-bold text-sky-800">Pecahan Pertama</div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Bulat</label>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      value={w1}
                      onChange={(e) => {
                        setW1(Math.max(0, Math.min(5, Number(e.target.value) || 0)));
                        setStoryText('Perhitungan pecahan buatanmu sendiri.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono font-bold bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Pembilang</label>
                    <input
                      type="number"
                      min={0}
                      max={d1 - 1}
                      value={n1}
                      onChange={(e) => {
                        setN1(Math.max(0, Math.min(d1, Number(e.target.value) || 0)));
                        setStoryText('Perhitungan pecahan buatanmu sendiri.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono font-bold bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Penyebut</label>
                    <input
                      type="number"
                      min={2}
                      max={12}
                      value={d1}
                      onChange={(e) => {
                        const nextD = Math.max(2, Math.min(12, Number(e.target.value) || 2));
                        setD1(nextD);
                        if (n1 >= nextD) setN1(nextD - 1);
                        setStoryText('Perhitungan pecahan buatanmu sendiri.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono font-bold bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Input Group 2 */}
              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 space-y-3">
                <div className="text-xs font-bold text-amber-800">Pecahan Kedua</div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Bulat</label>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      value={w2}
                      onChange={(e) => {
                        setW2(Math.max(0, Math.min(5, Number(e.target.value) || 0)));
                        setStoryText('Perhitungan pecahan buatanmu sendiri.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono font-bold bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Pembilang</label>
                    <input
                      type="number"
                      min={0}
                      max={d2 - 1}
                      value={n2}
                      onChange={(e) => {
                        setN2(Math.max(0, Math.min(d2, Number(e.target.value) || 0)));
                        setStoryText('Perhitungan pecahan buatanmu sendiri.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono font-bold bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Penyebut</label>
                    <input
                      type="number"
                      min={2}
                      max={12}
                      value={d2}
                      onChange={(e) => {
                        const nextD = Math.max(2, Math.min(12, Number(e.target.value) || 2));
                        setD2(nextD);
                        if (n2 >= nextD) setN2(nextD - 1);
                        setStoryText('Perhitungan pecahan buatanmu sendiri.');
                      }}
                      className="w-full px-3 py-2 text-sm font-mono font-bold bg-white border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
