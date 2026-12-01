import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  HelpCircle,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { BADGES, QUIZ_PACKS, QuizPack, QuizQuestion } from '../data/curriculum';
import { sound } from '../utils/sound';
import { BadgeIcon } from './BadgeIcon';
import { FractionShape } from './FractionShape';

export interface QuizCompletionPayload {
  packId: string;
  grade100: number;
  pointsEarned: number;
  correctCount: number;
  totalQuestions: number;
  maxStreak: number;
}

interface QuizSectionProps {
  bestGrades: Record<string, number>;
  onCompleteQuiz: (payload: QuizCompletionPayload) => string[];
  onGoToLeaderboard: () => void;
}

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = seedStr.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizSection: React.FC<QuizSectionProps> = ({
  bestGrades,
  onCompleteQuiz,
  onGoToLeaderboard,
}) => {
  const [activePack, setActivePack] = useState<QuizPack | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [points, setPoints] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);

  // Per-question interaction states
  const [answered, setAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [lastGain, setLastGain] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Type-specific answers
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [shadeMask, setShadeMask] = useState<boolean[]>([]);
  const [selectedCompare, setSelectedCompare] = useState<'<' | '=' | '>' | null>(null);
  const [pickedOrder, setPickedOrder] = useState<number[]>([]);

  // Completion state
  const [finishedResult, setFinishedResult] = useState<{
    grade100: number;
    pointsEarned: number;
    correctCount: number;
    total: number;
    maxStreak: number;
    newBadges: string[];
  } | null>(null);

  const currentQuestion: QuizQuestion | null = activePack
    ? activePack.questions[currentIndex] ?? null
    : null;

  const shuffledOrderItems = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'order' || !currentQuestion.orderTask) {
      return [];
    }
    return deterministicShuffle(
      currentQuestion.orderTask.fractions.map((f, originalIdx) => ({ ...f, originalIdx })),
      currentQuestion.id
    );
  }, [currentQuestion]);

  const resetQuestionInputs = (q: QuizQuestion | null) => {
    setAnswered(false);
    setIsCorrect(false);
    setLastGain(0);
    setShowHint(false);
    setSelectedMcq(null);
    setSelectedCompare(null);
    setPickedOrder([]);
    if (q?.type === 'shade' && q.targetFraction) {
      setShadeMask(Array.from({ length: q.targetFraction.den }, () => false));
    } else {
      setShadeMask([]);
    }
  };

  const startPack = (pack: QuizPack) => {
    sound.playStep();
    setActivePack(pack);
    setCurrentIndex(0);
    setPoints(0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setFinishedResult(null);
    resetQuestionInputs(pack.questions[0] ?? null);
  };

  const finalizeAnswer = (correct: boolean) => {
    if (answered) return;
    setAnswered(true);
    setIsCorrect(correct);

    if (correct) {
      const nextStreak = streak + 1;
      const bonus = Math.min(100, (nextStreak - 1) * 25);
      const gain = 100 + bonus;
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setCorrectCount((c) => c + 1);
      setPoints((p) => p + gain);
      setLastGain(gain);
      sound.playCorrect(nextStreak);
    } else {
      setStreak(0);
      setLastGain(0);
      sound.playWrong();
    }
  };

  const handleMcqAnswer = (idx: number) => {
    if (answered || !currentQuestion) return;
    setSelectedMcq(idx);
    finalizeAnswer(idx === currentQuestion.correctIndex);
  };

  const handleShadeToggle = (sliceIdx: number) => {
    if (answered) return;
    const next = [...shadeMask];
    next[sliceIdx] = !next[sliceIdx];
    const count = next.filter(Boolean).length;
    sound.playShade(count || 1);
    setShadeMask(next);
  };

  const handleCheckShade = () => {
    if (answered || !currentQuestion?.targetFraction) return;
    const shadedCount = shadeMask.filter(Boolean).length;
    finalizeAnswer(shadedCount === currentQuestion.targetFraction.num);
  };

  const handleCompareAnswer = (op: '<' | '=' | '>') => {
    if (answered || !currentQuestion?.comparePair) return;
    setSelectedCompare(op);
    finalizeAnswer(op === currentQuestion.comparePair.answer);
  };

  const handlePickOrderCard = (shuffledIdx: number) => {
    if (answered || !currentQuestion?.orderTask) return;
    if (pickedOrder.includes(shuffledIdx)) {
      sound.playClick();
      setPickedOrder(pickedOrder.filter((i) => i !== shuffledIdx));
      return;
    }
    const next = [...pickedOrder, shuffledIdx];
    sound.playShade(next.length);
    setPickedOrder(next);
  };

  const handleCheckOrder = () => {
    if (answered || !currentQuestion?.orderTask) return;
    if (pickedOrder.length !== shuffledOrderItems.length) return;
    const values = pickedOrder.map((idx) => {
      const f = shuffledOrderItems[idx];
      return f.num / f.den;
    });
    const dir = currentQuestion.orderTask.direction;
    const valid = values.every((v, i) => {
      if (i === 0) return true;
      return dir === 'asc' ? values[i - 1] <= v : values[i - 1] >= v;
    });
    finalizeAnswer(valid);
  };

  const handleNext = () => {
    if (!activePack) return;
    sound.stopSpeaking();
    if (currentIndex + 1 < activePack.questions.length) {
      sound.playClick();
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      resetQuestionInputs(activePack.questions[nextIdx]);
    } else {
      const total = activePack.questions.length;
      const grade100 = Math.round((correctCount / total) * 100);
      const newlyUnlocked = onCompleteQuiz({
        packId: activePack.id,
        grade100,
        pointsEarned: points,
        correctCount,
        totalQuestions: total,
        maxStreak,
      });
      if (newlyUnlocked.length > 0) {
        sound.playBadgeUnlock();
      } else {
        sound.playQuizFinish(grade100 >= 80);
      }
      setFinishedResult({
        grade100,
        pointsEarned: points,
        correctCount,
        total,
        maxStreak,
        newBadges: newlyUnlocked,
      });
    }
  };

  // 1. Finished Screen
  if (activePack && finishedResult) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-700 border border-amber-200 flex items-center justify-center">
            <Trophy size={32} />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-sky-700">
              {activePack.title} · Kuis Selesai
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {finishedResult.grade100 >= 85
                ? 'Hebat! Nilai Kamu Sangat Memuaskan'
                : finishedResult.grade100 >= 65
                  ? 'Bagus! Terus Berlatih Agar Sempurna'
                  : 'Tetap Semangat! Yuk Coba Lagi'}
            </h2>
          </div>

          {/* Automated Score Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Nilai Akhir</div>
              <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                {finishedResult.grade100}/100
              </div>
            </div>
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
              <div className="text-xs text-sky-700">Poin Leaderboard</div>
              <div className="text-2xl font-mono font-bold text-sky-800 tabular-nums mt-1">
                +{finishedResult.pointsEarned}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs text-emerald-700">Jawaban Benar</div>
              <div className="text-2xl font-mono font-bold text-emerald-800 tabular-nums mt-1">
                {finishedResult.correctCount}/{finishedResult.total}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-xs text-amber-700">Kombo Terbaik</div>
              <div className="text-2xl font-mono font-bold text-amber-800 tabular-nums mt-1">
                {finishedResult.maxStreak}x
              </div>
            </div>
          </div>

          {/* Newly Unlocked Badges */}
          {finishedResult.newBadges.length > 0 && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 text-left space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <Award size={18} className="text-amber-700" />
                <span>Lencana Penghargaan Baru Diraih!</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {finishedResult.newBadges.map((bId) => {
                  const def = BADGES.find((b) => b.id === bId);
                  if (!def) return null;
                  return (
                    <div
                      key={bId}
                      className="flex items-center gap-3 bg-white border border-amber-200 rounded-xl p-3"
                    >
                      <BadgeIcon badgeId={bId} unlocked size="md" />
                      <div>
                        <div className="text-sm font-bold text-slate-900">{def.name}</div>
                        <div className="text-xs text-slate-600">{def.criteria}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                startPack(activePack);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw size={16} />
              <span>Ulangi Kuis</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setActivePack(null);
                setFinishedResult(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
            >
              <span>Pilih Paket Lain</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onGoToLeaderboard();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer"
            >
              <Trophy size={16} />
              <span>Lihat Papan Peringkat</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Active Quiz Question Stage
  if (activePack && currentQuestion) {
    const progressPct = ((currentIndex + (answered ? 1 : 0)) / activePack.questions.length) * 100;

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Quiz Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  sound.stopSpeaking();
                  sound.playClick();
                  setActivePack(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                ← Daftar Kuis
              </button>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-sm font-bold text-slate-900">{activePack.title}</span>
            </div>

            <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold tabular-nums">
              {streak > 0 && (
                <span className="inline-flex items-center gap-1 text-orange-700">
                  <Flame size={15} />
                  <span>Kombo {streak}x</span>
                </span>
              )}
              <span className="font-mono text-sky-700">{points} Poin</span>
              <span className="text-slate-500">
                Soal {currentIndex + 1}/{activePack.questions.length}
              </span>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-xl">
              <span className="text-xs font-semibold text-sky-700">
                {currentQuestion.topicTag}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                {currentQuestion.prompt}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {currentQuestion.hint && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowHint((h) => !h);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  <HelpCircle size={14} />
                  <span>Petunjuk</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => sound.speakText(currentQuestion.prompt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg cursor-pointer"
              >
                <Volume2 size={14} />
                <span>Bacakan</span>
              </button>
            </div>
          </div>

          {showHint && currentQuestion.hint && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              <strong>Petunjuk:</strong> {currentQuestion.hint}
            </div>
          )}

          {/* Optional Visual Helper for MCQ */}
          {currentQuestion.type === 'mcq' && currentQuestion.visualPair && (
            <div className="flex flex-wrap items-center justify-center gap-8 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <FractionShape
                num={currentQuestion.visualPair.a.num}
                den={currentQuestion.visualPair.a.den}
                shape={currentQuestion.visualPair.shape ?? 'circle'}
                color="sky"
                size={145}
                label={currentQuestion.visualPair.a.label}
              />
              {currentQuestion.visualPair.b && (
                <FractionShape
                  num={currentQuestion.visualPair.b.num}
                  den={currentQuestion.visualPair.b.den}
                  shape={currentQuestion.visualPair.shape ?? 'circle'}
                  color="amber"
                  size={145}
                  label={currentQuestion.visualPair.b.label}
                />
              )}
            </div>
          )}

          {/* Renderer: MCQ */}
          {currentQuestion.type === 'mcq' && currentQuestion.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedMcq === idx;
                const isRightOption = idx === currentQuestion.correctIndex;
                let style =
                  'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-800';
                if (answered) {
                  if (isRightOption) {
                    style = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-300';
                  } else if (isSelected) {
                    style = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    style = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleMcqAnswer(idx)}
                    className={`flex items-center gap-3 p-4 text-left rounded-xl border font-semibold text-sm sm:text-base transition-all cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Renderer: Interactive Shading */}
          {currentQuestion.type === 'shade' && currentQuestion.targetFraction && (
            <div className="flex flex-col items-center gap-5 py-2">
              <FractionShape
                num={shadeMask.filter(Boolean).length}
                den={currentQuestion.targetFraction.den}
                shape={currentQuestion.targetFraction.shape}
                color="sky"
                size={210}
                interactive={!answered}
                shadedMask={shadeMask}
                onToggleSlice={handleShadeToggle}
              />
              <div className="text-sm font-mono font-semibold text-slate-700 tabular-nums">
                Terarsir: {shadeMask.filter(Boolean).length} dari{' '}
                {currentQuestion.targetFraction.den} bagian
              </div>
              {!answered && (
                <button
                  type="button"
                  onClick={handleCheckShade}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer"
                >
                  Periksa Arsiran
                </button>
              )}
            </div>
          )}

          {/* Renderer: Compare */}
          {currentQuestion.type === 'compare' && currentQuestion.comparePair && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex flex-col items-center gap-2">
                  <FractionShape
                    num={currentQuestion.comparePair.a.num}
                    den={currentQuestion.comparePair.a.den}
                    shape="circle"
                    color="sky"
                    size={150}
                    label={currentQuestion.comparePair.a.label}
                  />
                  <span className="font-mono text-xl font-bold text-sky-700 tabular-nums">
                    {currentQuestion.comparePair.a.num}/{currentQuestion.comparePair.a.den}
                  </span>
                </div>

                <div className="w-12 h-12 mx-auto rounded-xl bg-white border border-slate-300 flex items-center justify-center font-mono text-2xl font-bold text-slate-900">
                  {selectedCompare ?? '?'}
                </div>

                <div className="flex flex-col items-center gap-2">
                  <FractionShape
                    num={currentQuestion.comparePair.b.num}
                    den={currentQuestion.comparePair.b.den}
                    shape="circle"
                    color="amber"
                    size={150}
                    label={currentQuestion.comparePair.b.label}
                  />
                  <span className="font-mono text-xl font-bold text-amber-700 tabular-nums">
                    {currentQuestion.comparePair.b.num}/{currentQuestion.comparePair.b.den}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    { op: '<', label: 'Kurang Dari' },
                    { op: '=', label: 'Sama Besar' },
                    { op: '>', label: 'Lebih Besar' },
                  ] as { op: '<' | '=' | '>'; label: string }[]
                ).map((item) => {
                  const isRight = item.op === currentQuestion.comparePair?.answer;
                  const isPicked = selectedCompare === item.op;
                  let cls =
                    'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50 text-slate-900';
                  if (answered) {
                    if (isRight) {
                      cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    } else if (isPicked) {
                      cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    } else {
                      cls = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  }
                  return (
                    <button
                      key={item.op}
                      type="button"
                      disabled={answered}
                      onClick={() => handleCompareAnswer(item.op)}
                      className={`flex flex-col items-center justify-center gap-1 py-4 px-3 rounded-xl border transition-all cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="font-mono text-2xl font-bold">{item.op}</span>
                      <span className="text-xs font-semibold">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Renderer: Order Cards */}
          {currentQuestion.type === 'order' && currentQuestion.orderTask && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {shuffledOrderItems.map((item, idx) => {
                  const pickPos = pickedOrder.indexOf(idx);
                  const isPicked = pickPos !== -1;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handlePickOrderCard(idx)}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all cursor-pointer disabled:cursor-default ${
                        isPicked
                          ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-300'
                          : 'bg-white border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <span className="text-xs font-semibold text-sky-700 h-4">
                        {isPicked ? `Urutan #${pickPos + 1}` : 'Ketuk'}
                      </span>
                      <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                        {item.num}/{item.den}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <div className="text-sm font-medium text-slate-700 flex flex-wrap items-center gap-2">
                  <span>Urutan pilihan:</span>
                  {pickedOrder.length === 0 ? (
                    <span className="text-slate-400">Belum dipilih</span>
                  ) : (
                    pickedOrder.map((idx, i) => (
                      <React.Fragment key={idx}>
                        <span className="font-mono font-bold text-slate-900">
                          {shuffledOrderItems[idx].num}/{shuffledOrderItems[idx].den}
                        </span>
                        {i < pickedOrder.length - 1 && (
                          <span className="text-slate-400">→</span>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </div>

                {!answered && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setPickedOrder([]);
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg cursor-pointer"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      disabled={pickedOrder.length !== shuffledOrderItems.length}
                      onClick={handleCheckOrder}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 rounded-lg cursor-pointer disabled:cursor-not-allowed"
                    >
                      Periksa Urutan
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Feedback & Step-by-Step Explanation */}
          {answered && (
            <div
              className={`rounded-xl p-5 border space-y-3 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-base">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 size={20} className="text-emerald-600" />
                      <span>Benar! (+{lastGain} Poin)</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={20} className="text-rose-600" />
                      <span>Kurang Tepat — Mari Pelajari Pembahasannya</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => sound.speakText(currentQuestion.explanation)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  <Volume2 size={14} />
                  <span>Dengar Pembahasan</span>
                </button>
              </div>
              <p className="text-sm leading-relaxed">{currentQuestion.explanation}</p>
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 < activePack.questions.length
                      ? 'Soal Berikutnya'
                      : 'Lihat Hasil & Skor'}
                  </span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. Quiz Pack Selection Lobby
  return (
    <div className="space-y-8">
      <div className="space-y-1.5 border-b border-slate-200 pb-6 max-w-2xl">
        <p className="text-xs font-semibold text-sky-700">
          Sistem Skor Otomatis · Soal Interaktif & Suara
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Pilih Tantangan Kuis Pecahan
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Setiap jawaban benar menghasilkan 100 poin dasar ditambah bonus kombo beruntun. Nilai terbaikmu langsung masuk ke papan peringkat kelas.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {QUIZ_PACKS.map((pack) => {
          const best = bestGrades[pack.id];
          return (
            <div
              key={pack.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-sky-300 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                  <span>{pack.tpLabel}</span>
                  <span>Estimasi {pack.durationMinutes} menit</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{pack.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{pack.subtitle}</p>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold tabular-nums">
                  {best !== undefined ? (
                    <span className="text-emerald-700">Nilai Terbaik: {best}/100</span>
                  ) : (
                    <span className="text-slate-400">Belum dikerjakan</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => startPack(pack)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play size={15} />
                  <span>{best !== undefined ? 'Main Lagi' : 'Mulai Kuis'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
