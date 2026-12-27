import { useState, type ReactNode } from 'react';
import { CheckCircle2, Copy, Download, FileCode2, Folder } from 'lucide-react';
import {
  PDF_EXPECTED_OUTPUT,
  PHP_PROJECT_FILES,
  downloadSinglePhpFile,
  type PhpFileEntry,
} from '../data/phpProjectFiles';

/**
 * Pewarnaan sintaks ringan berbasis token React yang aman (tanpa dangerouslySetInnerHTML).
 */
function renderHighlightedLine(line: string, lineNumber: number): ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return <span className="text-[#789993] italic">{line || ' '}</span>;
  }

  const tokenRegex =
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\$[a-zA-Z_]\w*|\/\/.*$|\b(?:php|interface|abstract|class|extends|implements|public|protected|private|function|return|new|if|throw|empty|echo|require_once|parent|string|int|void|self)\b)/g;

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = 'text-[#E6F1EF]';
    if (token.startsWith('//')) {
      cls = 'text-[#789993] italic';
    } else if (token.startsWith('"') || token.startsWith("'")) {
      cls = 'text-[#FDE68A]';
    } else if (token.startsWith('$')) {
      cls = 'text-[#7DD3FC]';
    } else if (
      /^(interface|abstract|class|extends|implements|public|protected|private|function|return|new|if|throw|echo|require_once|parent|string|int|void|empty|php)$/.test(
        token,
      )
    ) {
      cls = 'text-[#5EEAD4] font-medium';
    }
    parts.push(
      <span key={`${lineNumber}-${idx++}`} className={cls}>
        {token}
      </span>,
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts.length > 0 ? parts : ' ';
}

export function CodeExplorerView({
  onDownloadZip,
  isDownloading,
}: {
  onDownloadZip: () => void;
  isDownloading: boolean;
}) {
  const [selectedPath, setSelectedPath] = useState<string>('index.php');
  const [copied, setCopied] = useState(false);

  const activeFile: PhpFileEntry =
    PHP_PROJECT_FILES.find((f) => f.path === selectedPath) ?? PHP_PROJECT_FILES[0];

  const folders = [
    { key: 'interfaces', label: 'interfaces/' },
    { key: 'abstracts', label: 'abstracts/' },
    { key: 'models', label: 'models/' },
    { key: 'root', label: 'sim-rme-oop/ (root)' },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-teal-brand">Kode Sumber PHP · Hal. 6–10</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Struktur Project sim-rme-oop
          </h1>
          <p className="text-[15px] leading-relaxed text-ink-muted">
            Seluruh file PHP siap pakai sesuai modul. Unduh sebagai satu arsip ZIP untuk langsung dijalankan dengan <span className="font-mono text-ink text-[13.5px]">php index.php</span>, XAMPP, atau Laragon.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-brand hover:bg-teal-brand-hover disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{isDownloading ? 'Membuat Arsip ZIP...' : 'Unduh sim-rme-oop.zip'}</span>
        </button>
      </section>

      {/* File Tree + Code Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: File Tree */}
        <nav
          aria-label="Daftar file PHP"
          className="lg:col-span-4 xl:col-span-3 bg-surface border border-line rounded-xl p-4 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-ink pb-2 border-b border-line">
            <Folder className="w-4 h-4 text-teal-brand" />
            <span className="font-mono">sim-rme-oop/</span>
          </div>

          <div className="space-y-4">
            {folders.map((folder) => {
              const files = PHP_PROJECT_FILES.filter((f) => f.folder === folder.key);
              return (
                <div key={folder.key} className="space-y-1">
                  <div className="px-2 text-[11px] font-mono font-medium text-ink-subtle">
                    {folder.label}
                  </div>
                  {files.map((file) => {
                    const isActive = file.path === activeFile.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-teal-soft text-teal-brand font-semibold'
                            : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                        }`}
                      >
                        <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-mono truncate">{file.fileName}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </nav>

        {/* Right: Code Viewer + Output Preview */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="font-mono text-sm font-semibold text-ink truncate">
                sim-rme-oop/{activeFile.path}
              </div>
              <div className="text-xs text-ink-muted">
                {activeFile.oopRole} · {activeFile.pdfPage}
              </div>
              <p className="text-xs text-ink-subtle leading-relaxed">{activeFile.description}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-ink bg-surface border border-line hover:bg-surface-muted rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-ok" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => downloadSinglePhpFile(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-teal-brand bg-teal-soft border border-teal-line hover:bg-[#dcfaf3] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh File</span>
              </button>
            </div>
          </div>

          {/* Code Block */}
          <div className="bg-[#0F1E1C] text-[#E6F1EF] rounded-xl overflow-hidden border border-[#1E3532]">
            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full border-collapse font-mono text-[13px] leading-6">
                <tbody>
                  {activeFile.code.replace(/\n$/, '').split('\n').map((line, i) => (
                    <tr key={i}>
                      <td className="select-none pr-4 text-right text-[#587872] tabular-nums align-top w-8">
                        {i + 1}
                      </td>
                      <td className="whitespace-pre align-top">
                        {activeFile.fileName.endsWith('.php')
                          ? renderHighlightedLine(line, i)
                          : line || ' '}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Expected Output Box matching PDF Page 11 */}
          <div className="bg-surface border border-line rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">
                Output yang Diharapkan Saat Menjalankan <span className="font-mono">index.php</span> (Hal. 11)
              </h2>
              <span className="text-xs text-ink-subtle">Perintah: php index.php</span>
            </div>
            <pre className="bg-surface-muted border border-line rounded-lg p-4 font-mono text-xs sm:text-[13px] text-ink leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {PDF_EXPECTED_OUTPUT}
            </pre>
            <p className="text-xs text-ink-subtle leading-relaxed">
              Catatan kecil dari modul: pada baris Spesialis tercetak <span className="font-mono text-ink">dr. dr. Siti Rahma, Sp.JP.</span> karena parameter nama sudah memuat awalan <span className="font-mono text-ink">dr.</span> dan template di <span className="font-mono text-ink">DokterSpesialis.php</span> menambahkan <span className="font-mono text-ink">dr.</span> lagi. Kode dipertahankan persis sesuai modul PDF agar hasil cocok dengan tugas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
