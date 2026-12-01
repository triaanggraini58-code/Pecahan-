import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Eye,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { LESSON_SUMMARIES } from '../data/curriculum';
import { compareFractions, lcm } from '../utils/math';
import { sound } from '../utils/sound';
import { FractionShape, ShapeType } from './FractionShape';

interface ExploreSectionProps {
  onUnlockVisualExplorer: () => void;
  onStartQuiz: () => void;
}

interface PresetItem {
  id: string;
  label: string;
  n1: number;
  d1: number;
  n2: number;
  d2: number;
  shape: ShapeType;
  contextNote: string;
}

const PRESETS: PresetItem[] = [
  {
    id: 'pizza',
    label: 'Pizza Andi & Budi (2/3 vs 3/4)',
    n1: 2,
    d1: 3,
    n2: 3,
    d2: 4,
    shape: 'circle',
    contextNote:
      'Masalah Pertemuan 1: Andi mendapat 2/3 bagian pizza, Budi mendapat 3/4 bagian pizza yang sama besar.',
  },
  {
    id: 'lkm1',
    label: 'LKM 1 (1/3 vs 3/5)',
    n1: 1,
    d1: 3,
    n2: 3,
    d2: 5,
    shape: 'rect',
    contextNote:
      'Latihan LKM Pertemuan 1: Arsir bangun datar lalu bandingkan luas arsiran 1/3 dan 3/5.',
  },
  {
    id: 'formatif',
    label: 'Formatif (3/5 vs 2/3)',
    n1: 3,
    d1: 5,
    n2: 2,
    d2: 3,
    shape: 'circle',
    contextNote:
      'Asesmen Formatif TP 5.3.1: Bandingkan 3/5 dan 2/3 menggunakan gambar arsir dan KPK.',
  },
  {
    id: 'senilai',
    label: 'Pecahan Senilai (1/2 = 2/4)',
    n1: 1,
    d1: 2,
    n2: 2,
    d2: 4,
    shape: 'rect',
    contextNote:
      'Konsep kekekalan nilai pecahan: meskipun pembilang dan penyebut berbeda, luas arsiran tetap sama besar.',
  },
];

function createMask(num: number, den: number): boolean[] {
  return Array.from({ length: den }, (_, i) => i < num);
}

export const ExploreSection: React.FC<ExploreSectionProps> = ({
  onUnlockVisualExplorer,
  onStartQuiz,
}) => {
  const [shape, setShape] = useState<ShapeType>('circle');
  const [activePreset, setActivePreset] = useState<string>('pizza');
  const [contextNote, setContextNote] = useState<string>(PRESETS[0].contextNote);

  const [d1, setD1] = useState<number>(3);
  const [mask1, setMask1] = useState<boolean[]>(() => createMask(2, 3));

  const [d2, setD2] = useState<number>(4);
  const [mask2, setMask2] = useState<boolean[]>(() => createMask(3, 4));

  const [showKpkGrid, setShowKpkGrid] = useState<boolean>(false);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('p1');
  const [interactions, setInteractions] = useState<number>(0);

  const n1 = mask1.filter(Boolean).length;
  const n2 = mask2.filter(Boolean).length;
  const kpkVal = lcm(d1, d2);
  const eqN1 = n1 * (kpkVal / d1);
  const eqN2 = n2 * (kpkVal / d2);
  const cmp = compareFractions(n1, d1, n2, d2);

  useEffect(() => {
    if (interactions >= 3) {
      onUnlockVisualExplorer();
    }
  }, [interactions, onUnlockVisualExplorer]);

  const registerInteraction = () => {
    setInteractions((prev) => prev + 1);
  };

  const applyPreset = (p: PresetItem) => {
    sound.playStep();
    setActivePreset(p.id);
    setShape(p.shape);
    setD1(p.d1);
    setMask1(createMask(p.n1, p.d1));
    setD2(p.d2);
    setMask2(createMask(p.n2, p.d2));
    setContextNote(p.contextNote);
    registerInteraction();
  };

  const updateFraction1 = (nextNum: number, nextDen: number) => {
    const safeDen = Math.max(2, Math.min(12, nextDen));
    const safeNum = Math.max(0, Math.min(safeDen, nextNum));
    setD1(safeDen);
    setMask1(createMask(safeNum, safeDen));
    setActivePreset('');
    registerInteraction();
  };

  const updateFraction2 = (nextNum: number, nextDen: number) => {
    const safeDen = Math.max(2, Math.min(12, nextDen));
    const safeNum = Math.max(0, Math.min(safeDen, nextNum));
    setD2(safeDen);
    setMask2(createMask(safeNum, safeDen));
    setActivePreset('');
    registerInteraction();
  };

  const toggleSlice1 = (idx: number) => {
    const next = [...mask1];
    next[idx] = !next[idx];
    const count = next.filter(Boolean).length;
    sound.playShade(count || 1);
    setMask1(next);
    setActivePreset('');
    registerInteraction();
  };

  const toggleSlice2 = (idx: number) => {
    const next = [...mask2];
    next[idx] = !next[idx];
    const count = next.filter(Boolean).length;
    sound.playShade(count || 1);
    setMask2(next);
    setActivePreset('');
    registerInteraction();
  };

  const handleReset = () => {
    sound.playClick();
    applyPreset(PRESETS[0]);
  };

  const speakComparison = () => {
    const cmpWords =
      cmp === '<'
        ? 'kurang dari'
        : cmp === '>'
          ? 'lebih besar dari'
          : 'sama besar dengan';
    const text = `${n1} per ${d1} ${cmpWords} ${n2} per ${d2}. Dengan menyamakan penyebut menggunakan KPK dari ${d1} dan ${d2} yaitu ${kpkVal}, maka ${n1} per ${d1} senilai dengan ${eqN1} per ${kpkVal}, dan ${n2} per ${d2} senilai dengan ${eqN2} per ${kpkVal}.`;
    sound.speakText(text);
  };

  const activeLesson =
    LESSON_SUMMARIES.find((l) => l.id === selectedLessonId) ?? LESSON_SUMMARIES[0];

  return (
    <div className="space-y-8">
      {/* Compact Hero Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-sky-700">
            Bab 3 · Bilangan Pecahan · Kelas 5 SD
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Eksplorasi Arsir & Perbandingan Pecahan
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Klik langsung bagian bangun datar untuk mengarsir pecahan, lalu amati perbandingan luas dan penyamaan penyebut menggunakan KPK.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={speakComparison}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 size={17} />
            <span>Bacakan Perbandingan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onStartQuiz();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Uji Pemahaman</span>
          </button>
        </div>
      </div>

      {/* Preset Problems & Shape Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                activePreset === p.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start md:self-auto">
          {(
            [
              { id: 'circle', label: 'Lingkaran Pizza' },
              { id: 'rect', label: 'Kertas Lipat' },
              { id: 'cup', label: 'Gelas Ukur' },
            ] as { id: ShapeType; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setShape(item.id);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                shape === item.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Zone: Interactive Visual Stage (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <p className="text-sm text-slate-600 font-medium">{contextNote}</p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowKpkGrid((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  showKpkGrid
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Eye size={14} />
                <span>{showKpkGrid ? 'Garis KPK Aktif' : 'Lihat Garis KPK'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset eksplorasi"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Interactive Comparison Stage */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-6 py-2">
            {/* Fraction A */}
            <div className="flex flex-col items-center gap-4 p-4 rounded-xl bg-sky-50/50 border border-sky-100">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-sky-800">Pecahan A</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-xs text-slate-500">Klik gambar untuk arsir</span>
              </div>
              <FractionShape
                num={n1}
                den={d1}
                shape={shape}
                color="sky"
                size={190}
                interactive
                shadedMask={mask1}
                onToggleSlice={toggleSlice1}
                kpkDenominator={kpkVal}
                showKpkLines={showKpkGrid}
              />
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center font-mono tabular-nums leading-none">
                  <span className="text-2xl font-bold text-sky-700">{n1}</span>
                  <span className="w-8 h-0.5 bg-slate-800 my-1" />
                  <span className="text-2xl font-bold text-slate-800">{d1}</span>
                </div>
                <div className="text-xs text-slate-600 tabular-nums">
                  <div>{Math.round((n1 / d1) * 100)}% terarsir</div>
                  <div className="font-mono text-sky-700 font-semibold">
                    = {eqN1}/{kpkVal}
                  </div>
                </div>
              </div>
            </div>

            {/* Center Comparison Symbol */}
            <div className="flex flex-col items-center justify-center gap-1.5">
              <div
                aria-live="polite"
                className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-mono text-3xl font-bold shadow-xs"
              >
                {cmp}
              </div>
              <span className="text-xs font-semibold text-slate-600 text-center">
                {cmp === '<'
                  ? 'Kurang Dari'
                  : cmp === '>'
                    ? 'Lebih Besar'
                    : 'Sama Besar'}
              </span>
            </div>

            {/* Fraction B */}
            <div className="flex flex-col items-center gap-4 p-4 rounded-xl bg-amber-50/50 border border-amber-100">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-amber-800">Pecahan B</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-xs text-slate-500">Klik gambar untuk arsir</span>
              </div>
              <FractionShape
                num={n2}
                den={d2}
                shape={shape}
                color="amber"
                size={190}
                interactive
                shadedMask={mask2}
                onToggleSlice={toggleSlice2}
                kpkDenominator={kpkVal}
                showKpkLines={showKpkGrid}
              />
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center font-mono tabular-nums leading-none">
                  <span className="text-2xl font-bold text-amber-700">{n2}</span>
                  <span className="w-8 h-0.5 bg-slate-800 my-1" />
                  <span className="text-2xl font-bold text-slate-800">{d2}</span>
                </div>
                <div className="text-xs text-slate-600 tabular-nums">
                  <div>{Math.round((n2 / d2) * 100)}% terarsir</div>
                  <div className="font-mono text-amber-700 font-semibold">
                    = {eqN2}/{kpkVal}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mathematical KPK Breakdown Strip */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Pembuktian Matematis (Menyamakan Penyebut dengan KPK)
              </h2>
              <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                KPK({d1}, {d2}) = {kpkVal}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-1">
              <div className="bg-white border border-slate-200 rounded-lg p-3 font-mono tabular-nums">
                <div className="text-xs font-sans text-slate-500 mb-1">Ubah Pecahan A</div>
                <div className="font-semibold text-sky-700">
                  {n1}/{d1} = ({n1}×{kpkVal / d1})/({d1}×{kpkVal / d1}) = {eqN1}/{kpkVal}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 font-mono tabular-nums">
                <div className="text-xs font-sans text-slate-500 mb-1">Ubah Pecahan B</div>
                <div className="font-semibold text-amber-700">
                  {n2}/{d2} = ({n2}×{kpkVal / d2})/({d2}×{kpkVal / d2}) = {eqN2}/{kpkVal}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 font-mono tabular-nums">
                <div className="text-xs font-sans text-slate-500 mb-1">Kesimpulan</div>
                <div className="font-bold text-slate-900">
                  {eqN1}/{kpkVal} {cmp} {eqN2}/{kpkVal} → {n1}/{d1} {cmp} {n2}/{d2}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Zone: Control & Concept Deck (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Sliders & Step Controls */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <h2 className="text-base font-bold text-slate-900">Atur Nilai Pecahan</h2>

            {/* Controls for Fraction A */}
            <div className="space-y-3 pb-4 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-sky-700">
                  Pecahan A ({n1}/{d1})
                </span>
                <span className="text-xs text-slate-500">Pembilang / Penyebut</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <label htmlFor="numA">Pembilang (bagian diarsir): {n1}</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction1(n1 - 1, d1);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Kurangi pembilang A"
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction1(n1 + 1, d1);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Tambah pembilang A"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <input
                  id="numA"
                  type="range"
                  min={0}
                  max={d1}
                  value={n1}
                  onChange={(e) => {
                    sound.playShade(Number(e.target.value) || 1);
                    updateFraction1(Number(e.target.value), d1);
                  }}
                  className="w-full fraction-slider"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <label htmlFor="denA">Penyebut (total bagian): {d1}</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction1(n1, d1 - 1);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Kurangi penyebut A"
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction1(n1, d1 + 1);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Tambah penyebut A"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <input
                  id="denA"
                  type="range"
                  min={2}
                  max={12}
                  value={d1}
                  onChange={(e) => {
                    sound.playClick();
                    updateFraction1(n1, Number(e.target.value));
                  }}
                  className="w-full fraction-slider"
                />
              </div>
            </div>

            {/* Controls for Fraction B */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-amber-700">
                  Pecahan B ({n2}/{d2})
                </span>
                <span className="text-xs text-slate-500">Pembilang / Penyebut</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <label htmlFor="numB">Pembilang (bagian diarsir): {n2}</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction2(n2 - 1, d2);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Kurangi pembilang B"
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction2(n2 + 1, d2);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Tambah pembilang B"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <input
                  id="numB"
                  type="range"
                  min={0}
                  max={d2}
                  value={n2}
                  onChange={(e) => {
                    sound.playShade(Number(e.target.value) || 1);
                    updateFraction2(Number(e.target.value), d2);
                  }}
                  className="w-full fraction-slider amber-slider"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <label htmlFor="denB">Penyebut (total bagian): {d2}</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction2(n2, d2 - 1);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Kurangi penyebut B"
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateFraction2(n2, d2 + 1);
                      }}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                      aria-label="Tambah penyebut B"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <input
                  id="denB"
                  type="range"
                  min={2}
                  max={12}
                  value={d2}
                  onChange={(e) => {
                    sound.playClick();
                    updateFraction2(n2, Number(e.target.value));
                  }}
                  className="w-full fraction-slider amber-slider"
                />
              </div>
            </div>
          </div>

          {/* Ringkasan Modul Ajar (5 Pertemuan) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-sky-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Ringkasan Materi Modul Ajar
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  sound.speakText(
                    `${activeLesson.title}. ${activeLesson.summary} Contoh: ${activeLesson.exampleProblem}`
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
              >
                <Volume2 size={15} />
                <span>Dengar</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {LESSON_SUMMARIES.map((lesson, idx) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedLessonId(lesson.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedLessonId === lesson.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  P{idx + 1}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="text-xs font-semibold text-slate-500">
                {activeLesson.meeting} · {activeLesson.tp}
              </div>
              <h3 className="font-bold text-slate-900 text-base">{activeLesson.title}</h3>
              <p className="text-slate-600 leading-relaxed">{activeLesson.summary}</p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                <div className="text-xs font-semibold text-slate-700">Contoh Kontekstual:</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeLesson.exampleProblem}
                </p>
              </div>
              <p className="text-xs text-emerald-700 font-medium">
                Aturan Kunci: {activeLesson.keyRule}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
