/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Header, type AppView } from './components/Header';
import { SimulatorView } from './components/SimulatorView';
import { ArchitectureView } from './components/ArchitectureView';
import { CodeExplorerView } from './components/CodeExplorerView';
import { LearnQuizView } from './components/LearnQuizView';
import { downloadSimRmeZip } from './data/phpProjectFiles';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('simulator');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);

  const handleDownloadZip = async () => {
    setIsDownloading(true);
    setDownloadMessage(null);
    try {
      await downloadSimRmeZip();
      setDownloadMessage('Arsip sim-rme-oop.zip berhasil diunduh.');
      setTimeout(() => setDownloadMessage(null), 3200);
    } catch {
      setDownloadMessage('Gagal menyiapkan arsip ZIP. Silakan coba kembali.');
      setTimeout(() => setDownloadMessage(null), 3200);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onDownloadZip={handleDownloadZip}
        isDownloading={isDownloading}
      />

      {downloadMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-ink bg-surface border border-teal-line rounded-xl shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-teal-brand shrink-0" />
          <span>{downloadMessage}</span>
        </div>
      )}

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeView === 'simulator' && (
          <SimulatorView
            onJumpToCode={() => setActiveView('code')}
            onJumpToArchitecture={() => setActiveView('architecture')}
          />
        )}
        {activeView === 'architecture' && <ArchitectureView />}
        {activeView === 'code' && (
          <CodeExplorerView
            onDownloadZip={handleDownloadZip}
            isDownloading={isDownloading}
          />
        )}
        {activeView === 'learn' && <LearnQuizView />}
      </main>

      <footer className="border-t border-line bg-surface mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-ink-subtle">
          <span>
            SIM-RME Mini · Modul Pembelajaran OOP Rekam Medis Rumah Sakit
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('code')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Kode Sumber PHP
            </button>
            <button
              type="button"
              onClick={() => setActiveView('learn')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Ringkasan & Kuis
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
