import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  EyeOff,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  UserPlus,
  Stethoscope,
} from 'lucide-react';
import {
  DokterGigi,
  DokterSpesialis,
  DokterUmum,
  Pasien,
  RekamMedis,
  TenagaMedis,
  buatOutputSimulasiDefault,
  formatRupiah,
  susunTeksOutput,
  type PemeriksaanLog,
} from '../oop/simRmeEngine';

type DeckTab = 'periksa' | 'pasien' | 'keamanan';

interface SecurityEvent {
  id: string;
  title: string;
  attemptedCode: string;
  allowed: boolean;
  message: string;
  concept: string;
}

const DEFAULT_DOCTORS: TenagaMedis[] = [
  new DokterUmum('dr. Andi Pratama', '198501012010011001'),
  new DokterSpesialis('dr. Siti Rahma', '198005122008012002', 'JP'),
  new DokterGigi('drg. Budi Hartono', '198904182015021004'),
];

export function SimulatorView({
  onJumpToCode,
  onJumpToArchitecture,
}: {
  onJumpToCode: () => void;
  onJumpToArchitecture: () => void;
}) {
  const initial = useMemo(() => buatOutputSimulasiDefault(), []);

  const [pasienList, setPasienList] = useState<Pasien[]>([initial.pasien]);
  const [selectedRm, setSelectedRm] = useState<string>(initial.pasien.noRM);
  const [logs, setLogs] = useState<PemeriksaanLog[]>(initial.logs);
  const [activeTab, setActiveTab] = useState<DeckTab>('periksa');

  // Form pemeriksaan
  const [selectedDoctorIdx, setSelectedDoctorIdx] = useState<number>(0);
  const [keluhan, setKeluhan] = useState<string>('Sakit kepala dan demam ringan');
  const [formFeedback, setFormFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Form pasien baru
  const [newRm, setNewRm] = useState<string>('RM-2026-002');
  const [newNama, setNewNama] = useState<string>('Siti Aminah');
  const [newNik, setNewNik] = useState<string>('3273014508920004');
  const [pasienFeedback, setPasienFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Uji keamanan / Encapsulation (RekamMedis & Pasien)
  const [rekamMedisObj] = useState<RekamMedis>(() => new RekamMedis());
  const [icdInput, setIcdInput] = useState<string>('I20.9');
  const [peranInput, setPeranInput] = useState<string>('Perawat');
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([
    {
      id: 'sec-init',
      title: 'Sensor NIK Aktif',
      attemptedCode: '$pasien1->getNikMasked()',
      allowed: true,
      message: 'Akses melalui getter resmi berhasil: NIK disensor menjadi 331301******0001.',
      concept: 'Encapsulation (Getter)',
    },
  ]);
  const [copiedOutput, setCopiedOutput] = useState(false);

  const activePasien = useMemo(
    () => pasienList.find((p) => p.noRM === selectedRm) ?? pasienList[0],
    [pasienList, selectedRm],
  );

  const activeLogs = useMemo(
    () => logs.filter((item) => item.noRM === activePasien.noRM),
    [logs, activePasien.noRM],
  );

  const totalBiayaPasien = useMemo(
    () => activeLogs.reduce((sum, item) => sum + item.biaya, 0),
    [activeLogs],
  );

  const terminalText = useMemo(
    () => susunTeksOutput(activePasien, activeLogs),
    [activePasien, activeLogs],
  );

  const activeDoctor = DEFAULT_DOCTORS[selectedDoctorIdx];

  const handleJalankanPemeriksaan = (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);

    try {
      const dokter = DEFAULT_DOCTORS[selectedDoctorIdx];
      const pesanHasil = dokter.prosesPemeriksaan(activePasien, keluhan);
      const biaya = dokter.hitungBiayaKonsultasi();
      const diagnosisTersimpan = activePasien.getDiagnosis();
      const waktu = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const entry: PemeriksaanLog = {
        id: `log-${Date.now()}`,
        waktu,
        noRM: activePasien.noRM,
        namaPasien: activePasien.nama,
        nikMasked: activePasien.getNikMasked(),
        dokterLabel: dokter.getIdentitas(),
        dokterKelas: dokter.getJenis(),
        keluhan: keluhan.trim(),
        pesanHasil,
        biaya,
        diagnosisTersimpan,
        konsep:
          dokter instanceof DokterGigi
            ? 'Ekstensibilitas (Subclass Baru)'
            : 'Inheritance & Polymorphism',
      };

      setLogs((prev) => [...prev, entry]);
      setFormFeedback({
        type: 'ok',
        text: `Tersimpan via ${dokter.getJenis()} (${formatRupiah(biaya)}).`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan validasi.';
      setFormFeedback({ type: 'err', text: msg });
      setSecurityEvents((prev) => [
        {
          id: `sec-${Date.now()}`,
          title: 'Validasi setDiagnosis() Menolak Input Kosong',
          attemptedCode: `$pasien->setDiagnosis("", $${DEFAULT_DOCTORS[selectedDoctorIdx].getJenis()})`,
          allowed: false,
          message: `Exception: ${msg}`,
          concept: 'Encapsulation (Setter Validation)',
        },
        ...prev,
      ]);
    }
  };

  const handleTambahPasien = (e: React.FormEvent) => {
    e.preventDefault();
    setPasienFeedback(null);

    const rmTrim = newRm.trim();
    const namaTrim = newNama.trim();
    const nikTrim = newNik.trim().replace(/\D/g, '');

    if (!rmTrim || !namaTrim) {
      setPasienFeedback({ type: 'err', text: 'Nomor RM dan Nama pasien wajib diisi.' });
      return;
    }
    if (nikTrim.length < 12) {
      setPasienFeedback({ type: 'err', text: 'Masukkan minimal 12 digit angka NIK untuk simulasi sensor.' });
      return;
    }
    if (pasienList.some((p) => p.noRM === rmTrim)) {
      setPasienFeedback({ type: 'err', text: `Nomor RM ${rmTrim} sudah terdaftar.` });
      return;
    }

    const pasienBaru = new Pasien(rmTrim, namaTrim, nikTrim);
    setPasienList((prev) => [...prev, pasienBaru]);
    setSelectedRm(pasienBaru.noRM);
    setPasienFeedback({
      type: 'ok',
      text: `Objek Pasien ${pasienBaru.noRM} dibuat. NIK disensor: ${pasienBaru.getNikMasked()}.`,
    });

    const nextNum = String(pasienList.length + 2).padStart(3, '0');
    setNewRm(`RM-2026-${nextNum}`);
    setNewNama('');
    setNewNik('');
  };

  const handleResetDefault = () => {
    const fresh = buatOutputSimulasiDefault();
    setPasienList([fresh.pasien]);
    setSelectedRm(fresh.pasien.noRM);
    setLogs(fresh.logs);
    setFormFeedback(null);
    setPasienFeedback(null);
    setKeluhan('Sakit kepala dan demam ringan');
    setSecurityEvents([
      {
        id: `sec-reset-${Date.now()}`,
        title: 'Simulasi Direset ke Skenario Modul PDF',
        attemptedCode: 'php index.php',
        allowed: true,
        message: 'Data kembali ke Budi Santoso (RM-2026-001) sesuai halaman 10–11 modul.',
        concept: 'Class & Object Reset',
      },
    ]);
  };

  const handleTestDirectPrivateAccess = () => {
    setSecurityEvents((prev) => [
      {
        id: `sec-${Date.now()}`,
        title: 'Akses Langsung Atribut Private Diblokir',
        attemptedCode: `echo $pasien1->nik;`,
        allowed: false,
        message: 'Fatal error: Uncaught Error: Cannot access private property Pasien::$nik.',
        concept: 'Access Modifier (private)',
      },
      ...prev,
    ]);
  };

  const handleTestEmptyDiagnosis = () => {
    try {
      activePasien.setDiagnosis('   ', activeDoctor);
    } catch (err) {
      setSecurityEvents((prev) => [
        {
          id: `sec-${Date.now()}`,
          title: 'Exception pada Diagnosis Kosong',
          attemptedCode: `$pasien1->setDiagnosis("   ", $${activeDoctor.getJenis()});`,
          allowed: false,
          message: `Uncaught Exception: ${err instanceof Error ? err.message : 'Diagnosis tidak boleh kosong!'}`,
          concept: 'Encapsulation (Setter)',
        },
        ...prev,
      ]);
    }
  };

  const handleTestDirectProtectedAccess = () => {
    setSecurityEvents((prev) => [
      {
        id: `sec-${Date.now()}`,
        title: 'Akses Langsung Atribut Protected Diblokir',
        attemptedCode: `echo $dokterUmum->nip;`,
        allowed: false,
        message: 'Fatal error: Uncaught Error: Cannot access protected property TenagaMedis::$nip.',
        concept: 'Access Modifier (protected)',
      },
      ...prev,
    ]);
  };

  const handleTestRekamMedisRole = (e: React.FormEvent) => {
    e.preventDefault();
    const hasil = rekamMedisObj.setDiagnosa(icdInput, peranInput);
    setSecurityEvents((prev) => [
      {
        id: `sec-${Date.now()}`,
        title: hasil.ok
          ? 'Pembaruan Diagnosa ICD Diizinkan'
          : 'Pembaruan Diagnosa ICD Ditolak',
        attemptedCode: `$rm->setDiagnosa("${icdInput}", "${peranInput}");`,
        allowed: hasil.ok,
        message: hasil.pesan,
        concept: 'RekamMedis Encapsulation (Hal. 3)',
      },
      ...prev,
    ]);
  };

  const handleCopyOutput = async () => {
    try {
      await navigator.clipboard.writeText(terminalText);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      setCopiedOutput(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Compact Editorial Intro */}
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-teal-brand">
            Studi Kasus Modul · Hal. 6–11
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Simulasi Rekam Medis Berbasis OOP
          </h1>
          <p className="text-[15px] leading-relaxed text-ink-muted">
            Jalankan skenario asli dari modul pembelajaran, uji proteksi data sensitif dengan{' '}
            <span className="font-mono text-ink text-[13.5px]">private</span> dan{' '}
            <span className="font-mono text-ink text-[13.5px]">protected</span>, lalu lihat perbedaan tarif secara otomatis lewat{' '}
            <span className="font-medium text-ink">Polymorphism</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-ink bg-surface border border-line hover:bg-surface-muted rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Skenario Modul</span>
          </button>
          <button
            type="button"
            onClick={onJumpToCode}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-teal-brand bg-teal-soft border border-teal-line hover:bg-[#dcfaf3] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Lihat Kode PHP</span>
          </button>
        </div>
      </section>

      {/* Two-Zone Sandbox Layout (62% Left Stage / 38% Right Control Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT STAGE */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Patient Selector Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-ink-subtle mr-1">Objek Pasien Aktif:</span>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-muted rounded-lg">
                {pasienList.map((p) => {
                  const isActive = p.noRM === activePasien.noRM;
                  return (
                    <button
                      key={p.noRM}
                      type="button"
                      onClick={() => setSelectedRm(p.noRM)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-surface text-ink shadow-sm'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <span className="font-mono tabular-nums">{p.noRM}</span> · {p.nama}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-xs text-ink-subtle tabular-nums">
              {activeLogs.length} pemeriksaan · Total{' '}
              <span className="font-mono font-semibold text-ink">
                {formatRupiah(totalBiayaPasien)}
              </span>
            </div>
          </div>

          {/* Live Object Memory Inspector (Pasien) */}
          <section className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  Inspektor Objek: <span className="font-mono text-teal-brand">{activePasien.noRM}</span>
                </h2>
                <p className="text-xs text-ink-subtle">
                  Instance dari class Pasien · Hak akses atribut dipisahkan sesuai prinsip keamanan data medis
                </p>
              </div>
              <button
                type="button"
                onClick={onJumpToArchitecture}
                className="text-xs font-medium text-teal-brand hover:underline cursor-pointer whitespace-nowrap"
              >
                Buka diagram class
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Public attributes */}
              <div className="rounded-lg bg-mod-public-bg/70 border border-sky-200/80 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-mod-public">
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Public (Boleh untuk layar antrean)</span>
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="font-mono text-xs text-ink-subtle">$noRM</dt>
                    <dd className="font-mono font-medium text-ink tabular-nums text-right">
                      {activePasien.noRM}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="font-mono text-xs text-ink-subtle">$nama</dt>
                    <dd className="font-medium text-ink text-right">{activePasien.nama}</dd>
                  </div>
                </dl>
              </div>

              {/* Private attributes */}
              <div className="rounded-lg bg-mod-private-bg/70 border border-rose-200/80 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-mod-private">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Private (Dilindungi getter & setter)</span>
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="font-mono text-xs text-ink-subtle">$nik (via getter)</dt>
                    <dd className="inline-flex items-center gap-1.5 font-mono font-medium text-ink tabular-nums">
                      <EyeOff className="w-3.5 h-3.5 text-mod-private" />
                      <span>{activePasien.getNikMasked()}</span>
                    </dd>
                  </div>
                  <div className="space-y-0.5">
                    <dt className="font-mono text-xs text-ink-subtle">$diagnosis (via getDiagnosis)</dt>
                    <dd className="text-[13px] text-ink leading-snug">
                      {activePasien.getDiagnosis()}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>

          {/* Terminal Output Console (Exact PDF Hal. 11 format) */}
          <section className="bg-[#0F1E1C] text-[#E6F1EF] rounded-xl overflow-hidden border border-[#1E3532]">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#1E3532] bg-[#132624]">
              <div className="text-xs font-medium text-[#B7CEC9] truncate">
                Keluaran Terminal · <span className="font-mono text-[#E6F1EF]">php index.php</span>
              </div>
              <button
                type="button"
                onClick={handleCopyOutput}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#D6E8E4] hover:text-white bg-[#1D3834] hover:bg-[#244540] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedOutput ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-5 font-mono text-[13px] leading-relaxed overflow-x-auto whitespace-pre-wrap break-words tabular-nums">
              {terminalText}
            </pre>
          </section>

          {/* Examination History Table (Tabular numerals, clean hairlines) */}
          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-line flex items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Riwayat Pemanggilan Method</h2>
              <span className="text-xs text-ink-subtle tabular-nums">
                {activeLogs.length} catatan
              </span>
            </div>
            {activeLogs.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-ink-muted">
                Belum ada pemeriksaan untuk pasien ini. Gunakan panel kanan untuk menjalankan{' '}
                <span className="font-mono text-ink">prosesPemeriksaan()</span>.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-line bg-surface-muted/60 text-xs font-semibold text-ink-muted">
                      <th className="py-3 px-4">Waktu</th>
                      <th className="py-3 px-4">Tenaga Medis</th>
                      <th className="py-3 px-4">Keluhan & Konsep</th>
                      <th className="py-3 px-4 text-right">Biaya</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {activeLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-surface-muted/40 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-ink-subtle tabular-nums whitespace-nowrap align-top">
                          {log.waktu}
                        </td>
                        <td className="py-3 px-4 align-top">
                          <div className="font-medium text-ink">{log.dokterLabel}</div>
                          <div className="font-mono text-xs text-ink-subtle">{log.dokterKelas}</div>
                        </td>
                        <td className="py-3 px-4 align-top">
                          <div className="text-ink">{log.keluhan}</div>
                          <div className="text-xs text-ink-subtle mt-0.5">{log.konsep}</div>
                        </td>
                        <td className="py-3 px-4 font-mono font-medium text-ink text-right tabular-nums whitespace-nowrap align-top">
                          {formatRupiah(log.biaya)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT CONTROL & CONCEPT DECK */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-5 lg:sticky lg:top-22">
          <section className="bg-surface border border-line rounded-xl p-5 space-y-5">
            {/* Segmented control tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-surface-muted rounded-lg">
              {(
                [
                  { id: 'periksa', label: 'Periksa' },
                  { id: 'pasien', label: 'Pasien Baru' },
                  { id: 'keamanan', label: 'Uji Proteksi' },
                ] as Array<{ id: DeckTab; label: string }>
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-2 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-surface text-teal-brand shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: PEMERIKSAAN (POLYMORPHISM) */}
            {activeTab === 'periksa' && (
              <form onSubmit={handleJalankanPemeriksaan} className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-ink">Jalankan Pemeriksaan</h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Satu perintah <span className="font-mono text-ink">prosesPemeriksaan()</span> menghasilkan catatan medis dan tarif berbeda sesuai class dokter.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-ink">
                    Pilih Tenaga Medis (Subclass)
                  </label>
                  <div className="space-y-2">
                    {DEFAULT_DOCTORS.map((doc, idx) => {
                      const isSelected = idx === selectedDoctorIdx;
                      return (
                        <button
                          key={doc.getIdentitas()}
                          type="button"
                          onClick={() => setSelectedDoctorIdx(idx)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-teal-brand bg-teal-soft'
                              : 'border-line bg-surface hover:bg-surface-muted'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-ink">{doc.nama}</span>
                            <span className="font-mono text-xs font-semibold text-teal-brand tabular-nums whitespace-nowrap">
                              {formatRupiah(doc.hitungBiayaKonsultasi())}
                            </span>
                          </div>
                          <div className="text-xs text-ink-muted mt-0.5 flex flex-wrap items-center gap-x-1.5">
                            <span className="font-mono">{doc.getJenis()}</span>
                            <span aria-hidden="true">·</span>
                            <span>{doc.getLabelRingkas()}</span>
                            {doc instanceof DokterGigi && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-teal-brand font-medium">Subclass tambahan</span>
                              </>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="keluhan-input" className="block text-xs font-semibold text-ink">
                    Keluhan Pasien
                  </label>
                  <textarea
                    id="keluhan-input"
                    rows={3}
                    value={keluhan}
                    onChange={(e) => setKeluhan(e.target.value)}
                    placeholder="Contoh: Demam dan batuk sejak 2 hari lalu"
                    className="w-full px-3 py-2 text-sm text-ink bg-canvas border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-brand focus:border-teal-brand resize-none"
                  />
                </div>

                {formFeedback && (
                  <div
                    role="status"
                    className={`flex items-start gap-2 p-3 rounded-lg text-xs leading-relaxed ${
                      formFeedback.type === 'ok'
                        ? 'bg-ok-bg text-ok'
                        : 'bg-mod-private-bg text-mod-private'
                    }`}
                  >
                    {formFeedback.type === 'ok' ? (
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{formFeedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-brand hover:bg-teal-brand-hover rounded-lg transition-colors cursor-pointer"
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>Jalankan prosesPemeriksaan()</span>
                </button>
              </form>
            )}

            {/* TAB 2: PASIEN BARU (CLASS & OBJECT) */}
            {activeTab === 'pasien' && (
              <form onSubmit={handleTambahPasien} className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-ink">Buat Objek Pasien Baru</h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Mencetak instance baru dari class <span className="font-mono text-ink">Pasien</span> ke dalam memori simulator.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rm-input" className="block text-xs font-semibold text-ink">
                    Nomor RM (<span className="font-mono font-normal text-mod-public">public</span>)
                  </label>
                  <input
                    id="rm-input"
                    type="text"
                    value={newRm}
                    onChange={(e) => setNewRm(e.target.value)}
                    placeholder="RM-2026-002"
                    className="w-full px-3 py-2 text-sm font-mono text-ink bg-canvas border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="nama-input" className="block text-xs font-semibold text-ink">
                    Nama Lengkap (<span className="font-mono font-normal text-mod-public">public</span>)
                  </label>
                  <input
                    id="nama-input"
                    type="text"
                    value={newNama}
                    onChange={(e) => setNewNama(e.target.value)}
                    placeholder="Siti Aminah"
                    className="w-full px-3 py-2 text-sm text-ink bg-canvas border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="nik-input" className="block text-xs font-semibold text-ink">
                    NIK (<span className="font-mono font-normal text-mod-private">private</span> — akan disensor)
                  </label>
                  <input
                    id="nik-input"
                    type="text"
                    inputMode="numeric"
                    value={newNik}
                    onChange={(e) => setNewNik(e.target.value)}
                    placeholder="3273014508920004"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-ink bg-canvas border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-brand"
                  />
                </div>

                {pasienFeedback && (
                  <div
                    role="status"
                    className={`flex items-start gap-2 p-3 rounded-lg text-xs leading-relaxed ${
                      pasienFeedback.type === 'ok'
                        ? 'bg-ok-bg text-ok'
                        : 'bg-mod-private-bg text-mod-private'
                    }`}
                  >
                    {pasienFeedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{pasienFeedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-brand hover:bg-teal-brand-hover rounded-lg transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Buat new Pasien()</span>
                </button>
              </form>
            )}

            {/* TAB 3: UJI PROTEKSI ENCAPSULATION */}
            {activeTab === 'keamanan' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-ink">Uji Keamanan Data Medis</h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Coba pelanggaran hak akses langsung untuk melihat bagaimana PHP OOP melindungi data pasien.
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleTestDirectPrivateAccess}
                    className="w-full text-left px-3 py-2.5 rounded-lg border border-line hover:border-rose-300 hover:bg-mod-private-bg/50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-ink">Akses langsung $pasien1-&gt;nik</div>
                    <div className="text-[11px] text-ink-subtle">Menguji blokir modifier private</div>
                  </button>

                  <button
                    type="button"
                    onClick={handleTestDirectProtectedAccess}
                    className="w-full text-left px-3 py-2.5 rounded-lg border border-line hover:border-amber-300 hover:bg-mod-protected-bg/50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-ink">Akses langsung $dokterUmum-&gt;nip</div>
                    <div className="text-[11px] text-ink-subtle">Menguji blokir modifier protected</div>
                  </button>

                  <button
                    type="button"
                    onClick={handleTestEmptyDiagnosis}
                    className="w-full text-left px-3 py-2.5 rounded-lg border border-line hover:border-rose-300 hover:bg-mod-private-bg/50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-ink">Isi diagnosis kosong via setter</div>
                    <div className="text-[11px] text-ink-subtle">Menguji Exception pada setDiagnosis()</div>
                  </button>
                </div>

                <form onSubmit={handleTestRekamMedisRole} className="pt-3 border-t border-line space-y-3">
                  <div className="text-xs font-semibold text-ink">
                    Simulasi RekamMedis::setDiagnosa() (Hal. 3)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label htmlFor="icd-input" className="block text-[11px] font-medium text-ink-subtle">
                        Kode ICD
                      </label>
                      <input
                        id="icd-input"
                        type="text"
                        value={icdInput}
                        onChange={(e) => setIcdInput(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono text-ink bg-canvas border border-line rounded-md focus:outline-none focus:ring-2 focus:ring-teal-brand"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="peran-select" className="block text-[11px] font-medium text-ink-subtle">
                        Peran Pengguna
                      </label>
                      <select
                        id="peran-select"
                        value={peranInput}
                        onChange={(e) => setPeranInput(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs text-ink bg-canvas border border-line rounded-md focus:outline-none focus:ring-2 focus:ring-teal-brand"
                      >
                        <option value="Perawat">Perawat</option>
                        <option value="Admin">Admin</option>
                        <option value="Dokter">Dokter</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-ink hover:bg-[#1e3532] rounded-lg transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Ubah Diagnosa</span>
                  </button>
                  <p className="text-[11px] text-ink-subtle">
                    Diagnosa tersimpan saat ini:{' '}
                    <span className="font-mono font-semibold text-ink">
                      {rekamMedisObj.getDiagnosa()}
                    </span>
                  </p>
                </form>

                {/* Recent Security Log */}
                <div className="pt-3 border-t border-line space-y-2 max-h-60 overflow-y-auto">
                  <div className="text-[11px] font-semibold text-ink-subtle">Log Pengujian Terakhir</div>
                  {securityEvents.slice(0, 5).map((ev) => (
                    <div
                      key={ev.id}
                      className={`p-2.5 rounded-lg text-xs space-y-1 border ${
                        ev.allowed
                          ? 'bg-ok-bg/70 border-emerald-200 text-ink'
                          : 'bg-mod-private-bg/70 border-rose-200 text-ink'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold">
                        {ev.allowed ? (
                          <ShieldCheck className="w-3.5 h-3.5 text-ok shrink-0" />
                        ) : (
                          <ShieldAlert className="w-3.5 h-3.5 text-mod-private shrink-0" />
                        )}
                        <span className="truncate">{ev.title}</span>
                      </div>
                      <div className="font-mono text-[11px] text-ink-muted break-all">
                        {ev.attemptedCode}
                      </div>
                      <div className="text-[11px] text-ink-muted leading-snug">{ev.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
