import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Volume2, VolumeX, X } from 'lucide-react';
import { BADGES, INITIAL_STUDENTS, StudentEntry } from './data/curriculum';
import { sound } from './utils/sound';
import { BadgeIcon } from './components/BadgeIcon';
import { ExploreSection } from './components/ExploreSection';
import { LeaderboardSection } from './components/LeaderboardSection';
import { OperationsLabSection } from './components/OperationsLabSection';
import { QuizCompletionPayload, QuizSection } from './components/QuizSection';

type TabKey = 'explore' | 'lab' | 'quiz' | 'leaderboard';

interface PersistedState {
  studentName: string;
  avatarColor: string;
  totalPoints: number;
  bestQuizScore: number;
  quizzesCompleted: number;
  bestStreak: number;
  badges: string[];
  bestGrades: Record<string, number>;
}

const STORAGE_KEY = 'pecahan_pintar_5_bab3_v1';

const AVATAR_COLORS = [
  '#0284c7',
  '#059669',
  '#d97706',
  '#7c3aed',
  '#db2777',
  '#0f766e',
];

const DEFAULT_STATE: PersistedState = {
  studentName: 'Siswa Kelas 5',
  avatarColor: '#0284c7',
  totalPoints: 320,
  bestQuizScore: 0,
  quizzesCompleted: 0,
  bestStreak: 0,
  badges: [],
  bestGrades: {},
};

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      bestGrades:
        parsed.bestGrades && typeof parsed.bestGrades === 'object' ? parsed.bestGrades : {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('explore');
  const [userState, setUserState] = useState<PersistedState>(loadInitialState);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);

  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [draftName, setDraftName] = useState<string>(userState.studentName);
  const [draftColor, setDraftColor] = useState<string>(userState.avatarColor);

  const [badgeToast, setBadgeToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch {
      // ignore storage quota errors
    }
  }, [userState]);

  useEffect(() => {
    sound.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    sound.setVoiceEnabled(voiceEnabled);
  }, [voiceEnabled]);

  const showToastForBadge = useCallback((badgeId: string) => {
    setBadgeToast(badgeId);
    sound.playBadgeUnlock();
    setTimeout(() => {
      setBadgeToast((prev) => (prev === badgeId ? null : prev));
    }, 4500);
  }, []);

  // Build dynamic class leaderboard combining peers + current student, and assign rank badges
  const allStudents: StudentEntry[] = useMemo(() => {
    const currentEntry: StudentEntry = {
      id: 'current-student',
      name: userState.studentName,
      avatarColor: userState.avatarColor,
      totalPoints: userState.totalPoints,
      bestQuizScore: userState.bestQuizScore,
      quizzesCompleted: userState.quizzesCompleted,
      bestStreak: userState.bestStreak,
      badges: [...userState.badges],
      isCurrentUser: true,
    };

    const combined = [
      ...INITIAL_STUDENTS.map((s) => ({
        ...s,
        badges: s.badges.filter((b) => b !== 'juara-1' && b !== 'podium-top3'),
      })),
      currentEntry,
    ].sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return b.bestQuizScore - a.bestQuizScore;
    });

    return combined.map((student, idx) => {
      const rankBadges = [...student.badges];
      if (idx === 0 && !rankBadges.includes('juara-1')) {
        rankBadges.unshift('juara-1');
      }
      if (idx < 3 && !rankBadges.includes('podium-top3')) {
        rankBadges.push('podium-top3');
      }
      return { ...student, badges: rankBadges };
    });
  }, [userState]);

  const currentRank = allStudents.findIndex((s) => s.isCurrentUser) + 1;
  const currentStudentWithRank = allStudents.find((s) => s.isCurrentUser);

  const handleUnlockVisualExplorer = useCallback(() => {
    setUserState((prev) => {
      if (prev.badges.includes('penjelajah-visual')) return prev;
      setTimeout(() => showToastForBadge('penjelajah-visual'), 50);
      return {
        ...prev,
        totalPoints: prev.totalPoints + 40,
        badges: [...prev.badges, 'penjelajah-visual'],
      };
    });
  }, [showToastForBadge]);

  const handleEarnPracticePoints = useCallback((pts: number) => {
    setUserState((prev) => ({
      ...prev,
      totalPoints: prev.totalPoints + pts,
    }));
  }, []);

  const handleCompleteQuiz = useCallback(
    (payload: QuizCompletionPayload): string[] => {
      const newlyUnlocked: string[] = [];

      setUserState((prev) => {
        const nextBadges = [...prev.badges];
        const addBadge = (id: string) => {
          if (!nextBadges.includes(id)) {
            nextBadges.push(id);
            newlyUnlocked.push(id);
          }
        };

        if (payload.grade100 === 100) addBadge('nilai-sempurna');
        if (payload.maxStreak >= 5) addBadge('kombo-5');
        if (payload.packId === 'kuis-perbandingan' && payload.grade100 >= 80) {
          addBadge('ahli-kpk');
        }
        if (payload.packId === 'sumatif-bab3' && payload.grade100 >= 75) {
          addBadge('penakluk-bab3');
        }

        const nextTotalPoints = prev.totalPoints + payload.pointsEarned;
        // Check if current student now beats peer #1
        const topPeerPoints = Math.max(...INITIAL_STUDENTS.map((s) => s.totalPoints));
        if (nextTotalPoints > topPeerPoints && !prev.badges.includes('juara-1')) {
          newlyUnlocked.push('juara-1');
          nextBadges.push('juara-1');
        }

        const prevBestPack = prev.bestGrades[payload.packId] ?? 0;
        return {
          ...prev,
          totalPoints: nextTotalPoints,
          bestQuizScore: Math.max(prev.bestQuizScore, payload.grade100),
          quizzesCompleted: prev.quizzesCompleted + 1,
          bestStreak: Math.max(prev.bestStreak, payload.maxStreak),
          badges: nextBadges,
          bestGrades: {
            ...prev.bestGrades,
            [payload.packId]: Math.max(prevBestPack, payload.grade100),
          },
        };
      });

      return newlyUnlocked;
    },
    []
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    const cleaned = draftName.trim() || 'Siswa Kelas 5';
    setUserState((prev) => ({
      ...prev,
      studentName: cleaned,
      avatarColor: draftColor,
    }));
    setProfileOpen(false);
  };

  const handleResetProgress = () => {
    setUserState({
      ...DEFAULT_STATE,
      studentName: userState.studentName,
      avatarColor: userState.avatarColor,
    });
  };

  const switchTab = (tab: TabKey) => {
    sound.stopSpeaking();
    sound.playClick();
    setActiveTab(tab);
  };

  const navItems: { key: TabKey; label: string }[] = [
    { key: 'explore', label: 'Eksplorasi' },
    { key: 'lab', label: 'Lab Hitung' },
    { key: 'quiz', label: 'Kuis Seru' },
    { key: 'leaderboard', label: 'Peringkat' },
  ];

  const toastBadgeDef = badgeToast ? BADGES.find((b) => b.id === badgeToast) : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <a
            href="#explore"
            onClick={(e) => {
              e.preventDefault();
              switchTab('explore');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Pecahan Pintar 5
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-7 text-sm font-semibold"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => switchTab(item.key)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === item.key
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setDraftName(userState.studentName);
              setDraftColor(userState.avatarColor);
              setProfileOpen(true);
            }}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 max-w-[180px] truncate cursor-pointer"
          >
            {userState.studentName}
          </button>
        </div>

        {/* Mobile Nav Row */}
        <nav
          aria-label="Navigasi Seluler"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
        >
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => switchTab(item.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.key
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Clean Workspace Utility Strip (Unboxed Metadata + Audio Controls) */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-2.5 text-slate-600 tabular-nums">
            <span className="font-semibold text-slate-900">{userState.studentName}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Peringkat #{currentRank}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono font-bold text-sky-700">
              {userState.totalPoints.toLocaleString('id-ID')} Poin
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              {currentStudentWithRank?.badges.length ?? 0} Lencana
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>{soundEnabled ? 'Suara Aktif' : 'Suara Bisu'}</span>
            </button>

            <button
              type="button"
              disabled={!soundEnabled}
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                voiceEnabled && soundEnabled
                  ? 'bg-sky-50 text-sky-800 border-sky-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              <span>{voiceEnabled ? 'Narasi Suara: Nyala' : 'Narasi Suara: Mati'}</span>
            </button>
          </div>
        </div>

        {/* Active Section View */}
        {activeTab === 'explore' && (
          <ExploreSection
            onUnlockVisualExplorer={handleUnlockVisualExplorer}
            onStartQuiz={() => switchTab('quiz')}
          />
        )}

        {activeTab === 'lab' && (
          <OperationsLabSection onEarnPracticePoints={handleEarnPracticePoints} />
        )}

        {activeTab === 'quiz' && (
          <QuizSection
            bestGrades={userState.bestGrades}
            onCompleteQuiz={handleCompleteQuiz}
            onGoToLeaderboard={() => switchTab('leaderboard')}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardSection
            students={allStudents}
            onOpenProfileModal={() => {
              setDraftName(userState.studentName);
              setDraftColor(userState.avatarColor);
              setProfileOpen(true);
            }}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Media Pembelajaran Matematika Kelas V · Bab 3 Bilangan Pecahan
          </span>
          <span>
            Mengacu pada Modul Ajar UPT SPF SDN 106155 T.Hilir I (TP 5.3.1 – 5.3.3)
          </span>
        </div>
      </footer>

      {/* Badge Unlocked Notification Toast */}
      {toastBadgeDef && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-white border border-amber-300 shadow-lg rounded-2xl p-4 flex items-center gap-3.5"
        >
          <BadgeIcon badgeId={toastBadgeDef.id} unlocked size="md" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
              <Award size={14} />
              <span>Lencana Baru Terbuka!</span>
            </div>
            <div className="text-sm font-bold text-slate-900 truncate">
              {toastBadgeDef.name}
            </div>
            <div className="text-xs text-slate-600">{toastBadgeDef.criteria}</div>
          </div>
          <button
            type="button"
            onClick={() => setBadgeToast(null)}
            aria-label="Tutup notifikasi"
            className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Student Profile Modal */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Profil Siswa</h2>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Tutup modal profil"
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="studentNameInput" className="block text-xs font-semibold text-slate-700">
                  Nama Lengkap Siswa
                </label>
                <input
                  id="studentNameInput"
                  type="text"
                  maxLength={32}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Masukkan namamu..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Warna Avatar Papan Peringkat
                </span>
                <div className="flex items-center gap-2.5">
                  {AVATAR_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setDraftColor(hex);
                      }}
                      aria-label={`Pilih warna ${hex}`}
                      className={`w-9 h-9 rounded-xl transition-transform cursor-pointer ${
                        draftColor === hex
                          ? 'ring-2 ring-offset-2 ring-slate-900 scale-105'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
                >
                  Simpan Profil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
