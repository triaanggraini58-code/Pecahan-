import React from 'react';
import { Award, Crown, Medal, RotateCcw, Trophy } from 'lucide-react';
import { BADGES, StudentEntry } from '../data/curriculum';
import { sound } from '../utils/sound';
import { BadgeIcon } from './BadgeIcon';

interface LeaderboardSectionProps {
  students: StudentEntry[];
  onOpenProfileModal: () => void;
  onResetProgress: () => void;
}

export const LeaderboardSection: React.FC<LeaderboardSectionProps> = ({
  students,
  onOpenProfileModal,
  onResetProgress,
}) => {
  const sorted = [...students].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    return b.bestQuizScore - a.bestQuizScore;
  });

  const currentUser = sorted.find((s) => s.isCurrentUser);
  const currentRank = sorted.findIndex((s) => s.isCurrentUser) + 1;
  const topThree = sorted.slice(0, 3);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-sky-700">
            Motivasi Belajar Kelas V · Papan Peringkat & Penghargaan
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Peringkat Kelas & Lencana Penghargaan
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Kumpulkan poin dari kuis dan latihan KPK untuk naik ke posisi puncak dan meraih lencana Mahkota Juara 1 bagi siswa dengan nilai tertinggi.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenProfileModal();
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            Ubah Nama Siswa
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onResetProgress();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-rose-700 bg-slate-100 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Reset Skor Saya</span>
          </button>
        </div>
      </div>

      {/* Top 3 Podium Spotlight */}
      <section aria-label="Podium 3 Besar" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Podium Nilai Tertinggi</h2>
          {currentUser && (
            <span className="text-xs font-semibold text-slate-600 tabular-nums">
              Peringkatmu saat ini: #{currentRank} dari {sorted.length} siswa
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {topThree.map((student, index) => {
            const isFirst = index === 0;
            return (
              <div
                key={student.id}
                className={`rounded-2xl p-6 border flex flex-col justify-between gap-5 ${
                  isFirst
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl text-white font-display font-bold text-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: student.avatarColor }}
                    >
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500">
                        {isFirst
                          ? 'Juara 1 · Nilai Tertinggi'
                          : index === 1
                            ? 'Peringkat #2'
                            : 'Peringkat #3'}
                      </div>
                      <div className="font-bold text-slate-900 text-base">
                        {student.name}
                        {student.isCurrentUser ? ' (Kamu)' : ''}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isFirst
                        ? 'bg-amber-200/80 text-amber-800'
                        : index === 1
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-orange-100 text-orange-800'
                    }`}
                  >
                    {isFirst ? <Crown size={19} /> : <Medal size={19} />}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200/70 tabular-nums">
                  <div>
                    <div className="text-xs text-slate-500">Total Skor</div>
                    <div className="text-xl font-mono font-bold text-slate-900">
                      {student.totalPoints.toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Nilai Kuis Terbaik</div>
                    <div className="text-xl font-mono font-bold text-emerald-700">
                      {student.bestQuizScore}/100
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {student.badges.slice(0, 5).map((bId) => (
                    <BadgeIcon key={bId} badgeId={bId} unlocked size="sm" />
                  ))}
                  {student.badges.length === 0 && (
                    <span className="text-xs text-slate-400">Belum ada lencana</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full Leaderboard Table */}
      <section aria-label="Tabel Peringkat Kelas" className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Daftar Peringkat Lengkap</h2>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500">
                  <th className="py-3.5 px-4 w-16">Peringkat</th>
                  <th className="py-3.5 px-4">Nama Siswa</th>
                  <th className="py-3.5 px-4 text-right">Kuis Selesai</th>
                  <th className="py-3.5 px-4 text-right">Kombo Terbaik</th>
                  <th className="py-3.5 px-4 text-right">Nilai Tertinggi</th>
                  <th className="py-3.5 px-4">Lencana</th>
                  <th className="py-3.5 px-4 text-right">Total Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sorted.map((student, idx) => (
                  <tr
                    key={student.id}
                    className={
                      student.isCurrentUser
                        ? 'bg-sky-50/70 font-medium'
                        : 'hover:bg-slate-50/60'
                    }
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700 tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: student.avatarColor }}
                        >
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-900">
                          {student.name}
                          {student.isCurrentUser && (
                            <span className="ml-2 text-xs font-bold text-sky-700">
                              (Kamu)
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      {student.quizzesCompleted}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      {student.bestStreak}x
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      {student.bestQuizScore}/100
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1">
                        {student.badges.slice(0, 4).map((bId) => (
                          <BadgeIcon key={bId} badgeId={bId} unlocked size="sm" />
                        ))}
                        {student.badges.length > 4 && (
                          <span className="text-xs font-mono text-slate-500 ml-1 tabular-nums">
                            +{student.badges.length - 4}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {student.totalPoints.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Achievement Badges Showcase */}
      <section aria-label="Galeri Lencana Penghargaan" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy size={20} className="text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Galeri Lencana Penghargaan
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            {currentUser?.badges.length ?? 0} dari {BADGES.length} lencana terbuka
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge) => {
            const isUnlocked = currentUser?.badges.includes(badge.id) ?? false;
            return (
              <div
                key={badge.id}
                className={`rounded-2xl p-5 border flex items-start gap-4 transition-colors ${
                  isUnlocked
                    ? 'bg-white border-amber-200'
                    : 'bg-slate-50/70 border-slate-200 opacity-80'
                }`}
              >
                <BadgeIcon badgeId={badge.id} unlocked={isUnlocked} size="lg" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900">{badge.name}</h3>
                    {isUnlocked && (
                      <Award size={14} className="text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {badge.description}
                  </p>
                  <div className="text-xs font-semibold pt-1">
                    {isUnlocked ? (
                      <span className="text-emerald-700">Sudah Diraih</span>
                    ) : (
                      <span className="text-slate-500">Syarat: {badge.criteria}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
