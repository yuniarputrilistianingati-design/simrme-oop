import { useState } from 'react';
import { CheckCircle2, Lock, Shield, ShieldAlert, Unlock } from 'lucide-react';
import { UML_NODES } from '../data/moduleContent';

type ModifierType = 'public' | 'protected' | 'private';
type CallerContext = 'inside' | 'subclass' | 'outside';

const MODIFIER_SCENARIOS: Array<{
  id: string;
  label: string;
  ownerClass: string;
  property: string;
  modifier: ModifierType;
  example: string;
}> = [
  {
    id: 'pub-nama',
    label: 'Pasien::$nama',
    ownerClass: 'Pasien',
    property: '$nama',
    modifier: 'public',
    example: 'Nama pasien untuk layar antrean',
  },
  {
    id: 'pro-nip',
    label: 'TenagaMedis::$nip',
    ownerClass: 'TenagaMedis',
    property: '$nip',
    modifier: 'protected',
    example: 'NIP dokter untuk class induk & turunan',
  },
  {
    id: 'priv-nik',
    label: 'Pasien::$nik',
    ownerClass: 'Pasien',
    property: '$nik',
    modifier: 'private',
    example: 'Nomor KTP/NIK sensitif pasien',
  },
];

const CALLER_CONTEXTS: Array<{ id: CallerContext; label: string; desc: string }> = [
  { id: 'inside', label: 'Dalam class sendiri', desc: 'Method milik class pemilik atribut' },
  { id: 'subclass', label: 'Class turunan (extends)', desc: 'Misal: DokterUmum mengakses TenagaMedis' },
  { id: 'outside', label: 'Luar class (index.php)', desc: 'Akses langsung via objek $obj->properti' },
];

function evaluateAccess(modifier: ModifierType, context: CallerContext): {
  allowed: boolean;
  label: string;
  detail: string;
} {
  if (modifier === 'public') {
    return {
      allowed: true,
      label: 'Diizinkan',
      detail: 'Atribut public dapat dibaca dan diubah dari mana saja, baik dari dalam class, subclass, maupun file luar.',
    };
  }
  if (modifier === 'protected') {
    if (context === 'inside' || context === 'subclass') {
      return {
        allowed: true,
        label: 'Diizinkan',
        detail:
          context === 'inside'
            ? 'Class pemilik selalu dapat mengakses atribut protected miliknya sendiri.'
            : 'Subclass yang melakukan extends berhak mengakses atribut protected dari class induk.',
      };
    }
    return {
      allowed: false,
      label: 'Ditolak (Fatal Error)',
      detail: 'Cannot access protected property dari luar class. Gunakan public method seperti getIdentitas().',
    };
  }
  // private
  if (context === 'inside') {
    return {
      allowed: true,
      label: 'Diizinkan',
      detail: 'Hanya method di dalam class pemilik yang dapat membaca atau memodifikasi atribut private.',
    };
  }
  return {
    allowed: false,
    label: 'Ditolak (Fatal Error)',
    detail:
      context === 'subclass'
        ? 'Atribut private bahkan tidak diwariskan ke subclass. Gunakan getter/setter public jika diperlukan.'
        : 'Cannot access private property dari luar class. Wajib melalui getter/setter terkontrol (Encapsulation).',
  };
}

function VisibilitySymbol({ visibility }: { visibility: ModifierType }) {
  if (visibility === 'public') {
    return (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded font-mono text-xs font-bold bg-mod-public-bg text-mod-public shrink-0" title="public">
        +
      </span>
    );
  }
  if (visibility === 'protected') {
    return (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded font-mono text-xs font-bold bg-mod-protected-bg text-mod-protected shrink-0" title="protected">
        #
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-5 h-5 rounded font-mono text-xs font-bold bg-mod-private-bg text-mod-private shrink-0" title="private">
      -
    </span>
  );
}

export function ArchitectureView() {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('TenagaMedis');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('pro-nip');
  const [selectedContext, setSelectedContext] = useState<CallerContext>('outside');

  const activeNode = UML_NODES[selectedNodeId] ?? UML_NODES.TenagaMedis;
  const activeScenario =
    MODIFIER_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? MODIFIER_SCENARIOS[0];
  const accessResult = evaluateAccess(activeScenario.modifier, selectedContext);

  const renderNodeCard = (id: string, accentLabel: string) => {
    const node = UML_NODES[id];
    const isSelected = selectedNodeId === id;
    return (
      <button
        type="button"
        onClick={() => setSelectedNodeId(id)}
        className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
          isSelected
            ? 'bg-teal-soft border-teal-brand shadow-sm'
            : 'bg-surface border-line hover:border-teal-line hover:bg-surface-muted/40'
        }`}
      >
        <div className="text-[11px] font-mono text-ink-subtle">
          &laquo;{node.stereotype}&raquo;
        </div>
        <div className="text-base font-bold text-ink mt-0.5 truncate">{node.name}</div>
        <div className="text-xs text-teal-brand font-medium mt-1">{accentLabel}</div>
        <div className="mt-3 pt-2.5 border-t border-line/80 space-y-1">
          {node.attributes.slice(0, 2).map((attr) => (
            <div key={attr.signature} className="text-[11px] font-mono text-ink-muted truncate">
              {attr.visibility === 'public' ? '+' : attr.visibility === 'protected' ? '#' : '-'}{' '}
              {attr.signature}
            </div>
          ))}
          {node.methods.slice(0, 2).map((m) => (
            <div key={m.signature} className="text-[11px] font-mono text-ink-muted truncate">
              + {m.signature.split('(')[0]}()
            </div>
          ))}
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-10">
      <section className="space-y-2 border-b border-line pb-6">
        <p className="text-sm font-medium text-teal-brand">Arsitektur & Relasi Class · Hal. 2–9</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Diagram OOP SIM-RME Mini
        </h1>
        <p className="text-[15px] leading-relaxed text-ink-muted max-w-2xl">
          Klik salah satu class di bawah untuk melihat peran pilar OOP, atribut beserta hak aksesnya, serta file PHP terkait.
        </p>
      </section>

      {/* Diagram + Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Clean UML Hierarchy Canvas */}
        <div className="lg:col-span-7 xl:col-span-8 bg-surface border border-line rounded-xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-subtle">
            <span className="font-semibold text-ink">Hierarki Layanan & Tenaga Medis</span>
            <span>
              <span className="font-mono">+</span> public · <span className="font-mono">#</span> protected ·{' '}
              <span className="font-mono">-</span> private
            </span>
          </div>

          {/* Tier 1: Interface */}
          <div className="max-w-sm mx-auto">
            {renderNodeCard('LayananMedisInterface', 'Abstraction · Kontrak Method')}
          </div>

          {/* Dashed Connector: implements */}
          <div className="flex flex-col items-center -my-3">
            <svg width="24" height="36" viewBox="0 0 24 36" aria-hidden="true" className="text-ink-subtle">
              <polygon points="12,2 6,12 18,12" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <line x1="12" y1="12" x2="12" y2="35" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
            </svg>
            <span className="text-[11px] font-mono text-ink-subtle -mt-1">implements</span>
          </div>

          {/* Tier 2: Abstract Class */}
          <div className="max-w-sm mx-auto">
            {renderNodeCard('TenagaMedis', 'Abstract Class · Protected $nip')}
          </div>

          {/* Solid Fork Connector: extends */}
          <div className="flex flex-col items-center -my-3">
            <svg width="280" height="36" viewBox="0 0 280 36" aria-hidden="true" className="text-ink-subtle max-w-full">
              <polygon points="140,2 134,12 146,12" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <line x1="140" y1="12" x2="140" y2="22" stroke="currentColor" strokeWidth="1.5" />
              <line x1="65" y1="22" x2="215" y2="22" stroke="currentColor" strokeWidth="1.5" />
              <line x1="65" y1="22" x2="65" y2="35" stroke="currentColor" strokeWidth="1.5" />
              <line x1="215" y1="22" x2="215" y2="35" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span className="text-[11px] font-mono text-ink-subtle -mt-1">extends (Inheritance)</span>
          </div>

          {/* Tier 3: Concrete Subclasses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {renderNodeCard('DokterUmum', 'Polymorphism · Rp 75.000')}
            {renderNodeCard('DokterSpesialis', 'Polymorphism · Rp 200.000')}
          </div>

          {/* Separate Entity Row */}
          <div className="pt-5 border-t border-line space-y-3">
            <div className="text-xs font-semibold text-ink">Entitas Data Rekam Medis & Pasien</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderNodeCard('Pasien', 'Encapsulation · $nik & $diagnosis private')}
              {renderNodeCard('RekamMedis', 'Validasi Peran Dokter (Hal. 3)')}
            </div>
          </div>
        </div>

        {/* Right: Selected Node Inspector */}
        <aside className="lg:col-span-5 xl:col-span-4 bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-5 lg:sticky lg:top-22">
          <div className="space-y-1.5 border-b border-line pb-4">
            <div className="text-xs font-mono text-ink-subtle">
              &laquo;{activeNode.stereotype}&raquo; · {activeNode.file}
            </div>
            <h2 className="text-xl font-bold text-ink">{activeNode.name}</h2>
            <p className="text-xs font-semibold text-teal-brand">{activeNode.pillar}</p>
            <p className="text-sm text-ink-muted leading-relaxed pt-1">{activeNode.summary}</p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-ink">Atribut / Property</h3>
            {activeNode.attributes.length === 0 ? (
              <p className="text-xs text-ink-subtle italic">Tidak mendeklarasikan atribut baru.</p>
            ) : (
              <ul className="space-y-2">
                {activeNode.attributes.map((attr) => (
                  <li key={attr.signature} className="flex items-start gap-2.5 text-xs">
                    <VisibilitySymbol visibility={attr.visibility} />
                    <div className="min-w-0">
                      <div className="font-mono font-medium text-ink break-words">
                        {attr.signature}
                      </div>
                      <div className="text-ink-subtle mt-0.5">{attr.note}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-line">
            <h3 className="text-xs font-semibold text-ink">Method</h3>
            <ul className="space-y-2">
              {activeNode.methods.map((method) => (
                <li key={method.signature} className="flex items-start gap-2.5 text-xs">
                  <VisibilitySymbol visibility={method.visibility} />
                  <div className="min-w-0">
                    <div className="font-mono font-medium text-ink break-words">
                      {method.signature}
                    </div>
                    <div className="text-ink-subtle mt-0.5">{method.note}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Interactive Access Modifier Tester */}
      <section className="bg-surface border border-line rounded-xl p-5 sm:p-7 space-y-6">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-xl font-bold text-ink">Penguji Hak Akses (Access Modifiers)</h2>
          <p className="text-sm text-ink-muted">
            Pilih sebuah atribut dan lokasi pemanggilan kode untuk menguji apakah aksesnya diizinkan atau memicu galat.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-semibold text-ink">1. Pilih Atribut Target</div>
            {MODIFIER_SCENARIOS.map((sc) => {
              const isActive = sc.id === selectedScenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    isActive
                      ? 'border-teal-brand bg-teal-soft'
                      : 'border-line hover:bg-surface-muted'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-ink">{sc.label}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                      {sc.modifier === 'public' && <Unlock className="w-3 h-3 text-mod-public" />}
                      {sc.modifier === 'protected' && <Shield className="w-3 h-3 text-mod-protected" />}
                      {sc.modifier === 'private' && <Lock className="w-3 h-3 text-mod-private" />}
                      <span>{sc.modifier}</span>
                    </span>
                  </div>
                  <div className="text-[11px] text-ink-subtle mt-0.5">{sc.example}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-semibold text-ink">2. Pilih Lokasi Kode Pemanggil</div>
            {CALLER_CONTEXTS.map((ctx) => {
              const isActive = ctx.id === selectedContext;
              return (
                <button
                  key={ctx.id}
                  type="button"
                  onClick={() => setSelectedContext(ctx.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    isActive
                      ? 'border-teal-brand bg-teal-soft'
                      : 'border-line hover:bg-surface-muted'
                  }`}
                >
                  <div className="text-xs font-semibold text-ink">{ctx.label}</div>
                  <div className="text-[11px] text-ink-subtle mt-0.5">{ctx.desc}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-4">
            <div className="text-xs font-semibold text-ink mb-2">3. Hasil Evaluasi PHP</div>
            <div
              className={`h-[calc(100%-24px)] rounded-xl border p-5 flex flex-col justify-between gap-4 ${
                accessResult.allowed
                  ? 'bg-ok-bg/70 border-emerald-200'
                  : 'bg-mod-private-bg/70 border-rose-200'
              }`}
            >
              <div className="space-y-2">
                <div
                  className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                    accessResult.allowed ? 'text-ok' : 'text-mod-private'
                  }`}
                >
                  {accessResult.allowed ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" />
                  )}
                  <span>{accessResult.label}</span>
                </div>
                <p className="text-sm text-ink leading-relaxed">{accessResult.detail}</p>
              </div>
              <div className="pt-3 border-t border-black/10 font-mono text-xs text-ink-muted">
                {activeScenario.ownerClass}::{activeScenario.property} ({activeScenario.modifier})
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
