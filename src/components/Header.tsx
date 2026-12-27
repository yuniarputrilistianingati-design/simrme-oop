import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';

export type AppView = 'simulator' | 'architecture' | 'code' | 'learn';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'simulator', label: 'Simulator' },
  { id: 'architecture', label: 'Arsitektur OOP' },
  { id: 'code', label: 'Kode PHP' },
  { id: 'learn', label: 'Materi & Kuis' },
];

export function Header({
  activeView,
  onSelectView,
  onDownloadZip,
  isDownloading,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: AppView) => {
    onSelectView(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-line">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('simulator')}
          className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer hover:text-teal-brand transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-brand rounded"
        >
          SIM-RME Mini
        </button>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-brand rounded ${
                  isActive
                    ? 'text-teal-brand font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-brand"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isDownloading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-brand hover:bg-teal-brand-hover disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-brand"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{isDownloading ? 'Menyiapkan...' : 'Unduh ZIP'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-line bg-surface px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-teal-soft text-teal-brand font-semibold'
                    : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
