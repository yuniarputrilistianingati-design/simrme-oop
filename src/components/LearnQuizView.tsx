import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, RotateCcw, XCircle } from 'lucide-react';
import {
  ACCESS_MODIFIERS_TABLE,
  CLASS_COMPONENTS_TABLE,
  MODULE_PDF_PATH,
  OOP_SUMMARY_TABLE,
  QUIZ_QUESTIONS,
  WORKFLOW_STEPS,
} from '../data/moduleContent';

type LearnTab = 'ringkasan' | 'kuis' | 'pdf';

const STORAGE_KEY = 'sim-rme-oop-quiz-v1';

export function LearnQuizView() {
  const [tab, setTab] = useState<LearnTab>('ringkasan');
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }, [answers]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.reduce((sum, q) => {
    return sum + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelectAnswer = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => {
      if (prev[questionId] !== undefined) return prev;
      return { ...prev, [questionId]: optionIdx };
    });
  };

  const handleResetQuiz = () => {
    setAnswers({});
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-teal-brand">Referensi Modul · 11 Halaman</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Ringkasan Materi, Kuis & PDF Asli
          </h1>
          <p className="text-[15px] leading-relaxed text-ink-muted">
            Tinjau kembali tabel konsep inti dari modul pembelajaran, uji pemahaman melalui kuis singkat, atau baca dokumen PDF asli langsung di halaman ini.
          </p>
        </div>

        {/* Segmented Tabs */}
        <div className="flex items-center gap-1 p-1 bg-surface-muted rounded-lg shrink-0 self-start lg:self-auto">
          {(
            [
              { id: 'ringkasan', label: 'Ringkasan' },
              { id: 'kuis', label: `Kuis (${correctCount}/${QUIZ_QUESTIONS.length})` },
              { id: 'pdf', label: 'Dokumen PDF' },
            ] as Array<{ id: LearnTab; label: string }>
          ).map((item) => {
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  isActive
                    ? 'bg-surface text-teal-brand shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: RINGKASAN MODUL */}
      {tab === 'ringkasan' && (
        <div className="space-y-8">
          {/* Table 1: Pasangan dari Class */}
          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-line">
              <h2 className="text-lg font-bold text-ink">1. Pasangan dari Class (Pondasi Dasar OOP)</h2>
              <p className="text-xs text-ink-subtle mt-0.5">Halaman 1 modul pembelajaran</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-teal-brand text-white text-xs font-semibold">
                    <th className="py-3 px-4 w-44">Komponen</th>
                    <th className="py-3 px-4">Pengertian Konsep</th>
                    <th className="py-3 px-4">Analogi Rekam Medis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {CLASS_COMPONENTS_TABLE.map((row) => (
                    <tr key={row.component}>
                      <td className="py-3.5 px-4 font-semibold text-ink align-top">{row.component}</td>
                      <td className="py-3.5 px-4 text-ink-muted align-top leading-relaxed">{row.concept}</td>
                      <td className="py-3.5 px-4 text-ink align-top leading-relaxed">{row.analogy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Table 2: Access Modifiers */}
          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-line">
              <h2 className="text-lg font-bold text-ink">2. Pasangan dari Public (Access Modifiers)</h2>
              <p className="text-xs text-ink-subtle mt-0.5">Halaman 2 modul pembelajaran</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-teal-brand text-white text-xs font-semibold">
                    <th className="py-3 px-4 w-44">Modifier</th>
                    <th className="py-3 px-4">Cakupan Hak Akses</th>
                    <th className="py-3 px-4">Penerapan Rekam Medis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ACCESS_MODIFIERS_TABLE.map((row) => (
                    <tr key={row.modifier}>
                      <td className="py-3.5 px-4 font-mono font-semibold text-ink align-top">
                        {row.modifier}
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted align-top leading-relaxed">{row.scope}</td>
                      <td className="py-3.5 px-4 text-ink align-top leading-relaxed">
                        {row.medicalExample}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Table 3: Ringkasan 6 Konsep OOP */}
          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-line">
              <h2 className="text-lg font-bold text-ink">3. Ringkasan Penerapan pada Sistem Rekam Medis</h2>
              <p className="text-xs text-ink-subtle mt-0.5">Halaman 5 modul pembelajaran</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-teal-brand text-white text-xs font-semibold">
                    <th className="py-3 px-4 w-48">Konsep OOP</th>
                    <th className="py-3 px-4 w-60">Peran Teknis</th>
                    <th className="py-3 px-4">Manfaat Utama di Rumah Sakit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {OOP_SUMMARY_TABLE.map((row) => (
                    <tr key={row.concept}>
                      <td className="py-3.5 px-4 font-semibold text-ink align-top">{row.concept}</td>
                      <td className="py-3.5 px-4 text-ink-muted align-top">{row.role}</td>
                      <td className="py-3.5 px-4 text-ink align-top leading-relaxed">{row.benefit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4-Step Workflow */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-ink">4. Alur Kerja Aplikasi SIM-RME Mini (Hal. 10)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="bg-surface border border-line rounded-xl p-5 space-y-1.5"
                >
                  <div className="text-xs font-mono font-semibold text-teal-brand">
                    Langkah {item.step}
                  </div>
                  <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: KUIS EVALUASI */}
      {tab === 'kuis' && (
        <div className="space-y-6">
          <div className="bg-surface border border-line rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="text-base font-bold text-ink">
                Progres Evaluasi: {answeredCount} dari {QUIZ_QUESTIONS.length} soal terjawab
              </div>
              <div className="text-sm text-ink-muted tabular-nums">
                Skor benar saat ini:{' '}
                <span className="font-semibold text-teal-brand">
                  {correctCount} / {QUIZ_QUESTIONS.length}
                </span>{' '}
                ({Math.round((correctCount / QUIZ_QUESTIONS.length) * 100)}%)
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetQuiz}
              disabled={answeredCount === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-ink bg-surface border border-line hover:bg-surface-muted disabled:opacity-50 rounded-lg transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Kuis</span>
            </button>
          </div>

          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q, qIndex) => {
              const userChoice = answers[q.id];
              const isAnswered = userChoice !== undefined;
              const isCorrect = userChoice === q.correctIndex;

              return (
                <article
                  key={q.id}
                  className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-teal-brand">
                      Soal {qIndex + 1} · {q.topic}
                    </div>
                    <h3 className="text-base font-semibold text-ink leading-snug">
                      {q.question}
                    </h3>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      let styleClass =
                        'border-line bg-surface hover:bg-surface-muted text-ink';
                      if (isAnswered) {
                        if (optIdx === q.correctIndex) {
                          styleClass = 'border-emerald-300 bg-ok-bg text-ink';
                        } else if (optIdx === userChoice) {
                          styleClass = 'border-rose-300 bg-mod-private-bg text-ink';
                        } else {
                          styleClass = 'border-line bg-canvas text-ink-subtle';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectAnswer(q.id, optIdx)}
                          className={`w-full text-left flex items-start gap-3 p-3.5 rounded-lg border text-sm leading-snug transition-colors ${
                            isAnswered ? 'cursor-default' : 'cursor-pointer'
                          } ${styleClass}`}
                        >
                          <span className="font-mono text-xs font-semibold text-ink-subtle mt-0.5 shrink-0">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span className="flex-1">{opt}</span>
                          {isAnswered && optIdx === q.correctIndex && (
                            <CheckCircle2 className="w-4 h-4 text-ok shrink-0 mt-0.5" />
                          )}
                          {isAnswered &&
                            optIdx === userChoice &&
                            optIdx !== q.correctIndex && (
                              <XCircle className="w-4 h-4 text-mod-private shrink-0 mt-0.5" />
                            )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`p-3.5 rounded-lg text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-ok-bg/70 text-ink'
                          : 'bg-mod-private-bg/70 text-ink'
                      }`}
                    >
                      <span className="font-semibold">
                        {isCorrect ? 'Jawaban tepat.' : 'Kurang tepat.'}{' '}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: DOKUMEN PDF ASLI */}
      {tab === 'pdf' && (
        <section className="space-y-4">
          <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Modul Pembelajaran OOP — Rekam Medis Rumah Sakit
              </h2>
              <p className="text-xs text-ink-subtle">11 halaman · Format PDF asli dari lampiran</p>
            </div>
            <a
              href={MODULE_PDF_PATH}
              download="Modul_Pembelajaran_OOP_Rekam_Medis_Rumah_Sakit.pdf"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-teal-brand bg-teal-soft border border-teal-line hover:bg-[#dcfaf3] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Unduh PDF Asli</span>
            </a>
          </div>

          <div className="bg-surface border border-line rounded-xl overflow-hidden h-[720px]">
            <iframe
              src={MODULE_PDF_PATH}
              title="Modul Pembelajaran OOP — Rekam Medis Rumah Sakit"
              className="w-full h-full border-0"
            />
          </div>
        </section>
      )}
    </div>
  );
}
