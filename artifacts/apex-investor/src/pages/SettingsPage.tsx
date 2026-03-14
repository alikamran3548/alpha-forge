import { useState, useRef } from 'react';
import { Palette, Download, Upload, CheckCircle, AlertCircle, Loader2, ShieldCheck, Database, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme, THEMES, type ThemeId } from '@/lib/theme';
import { useQueryClient } from '@tanstack/react-query';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

type ImportMode = 'append' | 'replace';

interface ImportResult {
  success: boolean;
  imported?: Record<string, number>;
  error?: string;
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();

  // Export state
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  // Import state
  const [importMode, setImportMode] = useState<ImportMode>('append');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importFileName, setImportFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    setExporting(true);
    setExportDone(false);
    try {
      const res = await fetch(`${BASE}/api/data/export`);
      const blob = await res.blob();
      const filename = res.headers.get('Content-Disposition')?.match(/filename="(.+?)"/)?.[1]
        || `apex-investor-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      setExportDone(true);
      setTimeout(() => setExportDone(false), 3000);
    } catch {
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const json = JSON.parse(reader.result as string);
        if (!json.data || json.app !== 'APEX Investor') {
          setImportResult({ success: false, error: 'Invalid file format. Please use a file exported from APEX Investor.' });
          return;
        }

        if (importMode === 'replace' && !confirm('⚠️ This will DELETE all existing data and replace it with the imported data. Are you sure?')) {
          setImportFileName('');
          if (fileRef.current) fileRef.current.value = '';
          return;
        }

        setImporting(true);
        const res = await fetch(`${BASE}/api/data/import`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: json.data, mode: importMode }),
        });
        const result = await res.json();
        setImportResult(result);
        if (result.success) {
          // Invalidate all queries so the UI refreshes
          queryClient.invalidateQueries();
        }
      } catch {
        setImportResult({ success: false, error: 'Failed to parse file. Make sure it is a valid APEX Investor backup file.' });
      } finally {
        setImporting(false);
        if (fileRef.current) fileRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const sectionClass = "glass-panel rounded-2xl p-6 space-y-5";
  const dividerClass = "flex items-center gap-3";

  return (
    <div className="space-y-6 pb-24 max-w-3xl">
      <header className="border-b border-border/50 pb-5">
        <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">System</p>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Personalise your APEX Investor experience</p>
      </header>

      {/* ── THEME ─────────────────────────────────────────────────── */}
      <div className={sectionClass}>
        <div className={dividerClass}>
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Palette className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Theme</h2>
            <p className="text-xs text-muted-foreground">Choose your preferred colour scheme</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEMES.map(t => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as ThemeId)}
                className={cn(
                  "relative p-4 rounded-xl border-2 text-left transition-all hover:scale-[1.02] active:scale-100",
                  active ? "border-primary shadow-lg shadow-primary/20" : "border-border hover:border-border/80"
                )}
                style={{ background: t.preview.bg }}
              >
                {/* Colour swatches */}
                <div className="flex gap-1.5 mb-3">
                  <div className="w-6 h-6 rounded-full shadow-inner" style={{ background: t.preview.bg, border: '2px solid rgba(255,255,255,0.1)' }} />
                  <div className="w-6 h-6 rounded-full shadow" style={{ background: t.preview.primary }} />
                  <div className="w-6 h-6 rounded-full shadow-inner" style={{ background: t.preview.card, border: '2px solid rgba(255,255,255,0.08)' }} />
                </div>

                <p className="text-sm font-bold" style={{ color: t.preview.primary }}>{t.name}</p>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>{t.description}</p>

                {active && (
                  <div className="absolute top-3 right-3">
                    <CheckCircle className="w-4 h-4" style={{ color: t.preview.primary }} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground">Theme preference is saved in your browser and persists across sessions.</p>
      </div>

      {/* ── EXPORT ────────────────────────────────────────────────── */}
      <div className={sectionClass}>
        <div className={dividerClass}>
          <div className="w-9 h-9 rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
            <Database className="w-5 h-5 text-success" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Export Data</h2>
            <p className="text-xs text-muted-foreground">Download a full backup of all your data</p>
          </div>
        </div>

        <div className="bg-background/50 border border-border/50 rounded-xl p-4 space-y-3">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Exports everything — entries, portfolio positions, watchlist, books, resources, roadmap PDFs, and investor profiles — into a single <span className="text-foreground font-medium">.json</span> file. Keep this as a backup in case you ever need to restore your data.
          </p>
          <ul className="text-xs text-muted-foreground space-y-1">
            {['All section entries and notes', 'Paper portfolio positions with thesis', 'Watchlist stocks', 'Books library', 'Courses & resources', 'Roadmap PDFs', 'Investor wisdom profiles'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-success flex-shrink-0" /> {item}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={handleExport}
          disabled={exporting}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-md",
            exportDone
              ? "bg-success text-success-foreground shadow-success/20"
              : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/20",
            "disabled:opacity-70 disabled:cursor-not-allowed"
          )}
        >
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : exportDone ? <CheckCircle className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          {exporting ? 'Exporting...' : exportDone ? 'Downloaded!' : 'Export All Data'}
        </button>
      </div>

      {/* ── IMPORT ────────────────────────────────────────────────── */}
      <div className={sectionClass}>
        <div className={dividerClass}>
          <div className="w-9 h-9 rounded-xl bg-amber-400/10 flex items-center justify-center flex-shrink-0">
            <Upload className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Import Data</h2>
            <p className="text-xs text-muted-foreground">Restore data from a previous backup file</p>
          </div>
        </div>

        {/* Mode selector */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Import Mode</p>
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: 'append', label: 'Add to Existing', desc: 'Keeps your current data and adds imported items on top', icon: RefreshCw, color: 'text-blue-400' },
              { value: 'replace', label: 'Replace All', desc: 'Deletes all current data first, then imports. Cannot be undone.', icon: ShieldCheck, color: 'text-destructive' },
            ] as const).map(opt => (
              <button
                key={opt.value}
                onClick={() => setImportMode(opt.value)}
                className={cn(
                  "p-4 rounded-xl border-2 text-left transition-all",
                  importMode === opt.value
                    ? opt.value === 'replace' ? "border-destructive bg-destructive/5" : "border-primary bg-primary/5"
                    : "border-border hover:border-border/80"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <opt.icon className={cn("w-4 h-4", importMode === opt.value ? opt.color : "text-muted-foreground")} />
                  <span className={cn("text-sm font-bold", importMode === opt.value ? "text-foreground" : "text-muted-foreground")}>{opt.label}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <input ref={fileRef} type="file" accept=".json" onChange={handleFileSelect} className="hidden" />

        <button
          onClick={() => { setImportResult(null); setImportFileName(''); fileRef.current?.click(); }}
          disabled={importing}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 text-muted-foreground hover:text-primary transition-all disabled:opacity-70 disabled:cursor-not-allowed w-full justify-center"
        >
          {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {importing ? 'Importing...' : importFileName ? `Re-select file` : 'Choose Backup File (.json)'}
        </button>

        {/* Import result */}
        {importResult && (
          <div className={cn(
            "p-4 rounded-xl border",
            importResult.success ? "bg-success/10 border-success/30" : "bg-destructive/10 border-destructive/30"
          )}>
            <div className="flex items-center gap-2 mb-2">
              {importResult.success
                ? <CheckCircle className="w-5 h-5 text-success" />
                : <AlertCircle className="w-5 h-5 text-destructive" />
              }
              <span className={cn("font-bold text-sm", importResult.success ? "text-success" : "text-destructive")}>
                {importResult.success ? 'Import Successful' : 'Import Failed'}
              </span>
            </div>
            {importResult.success && importResult.imported && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                {Object.entries(importResult.imported).map(([key, count]) => (
                  count > 0 && (
                    <div key={key} className="bg-background/50 rounded-lg px-3 py-2 text-center">
                      <p className="text-lg font-bold text-success">{count}</p>
                      <p className="text-xs text-muted-foreground capitalize">{key}</p>
                    </div>
                  )
                ))}
              </div>
            )}
            {importResult.error && <p className="text-sm text-destructive/80 mt-1">{importResult.error}</p>}
          </div>
        )}

        <p className="text-xs text-muted-foreground">Only <span className="text-foreground font-medium">.json</span> files exported from APEX Investor are supported.</p>
      </div>
    </div>
  );
}
