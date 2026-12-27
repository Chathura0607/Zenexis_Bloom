"use client";

import React, { useEffect, useState } from "react";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { StorageSummary, exportAllDataBackup, getStorageSummary, idbClearAll, importAllDataBackup } from "@/lib/storage";
import { AppSettings, BrandConfig, DesignLanguage, TypingMode, UserSession } from "@/lib/types";
import { Check, Copy, Download, KeyRound, Moon, Plus, ShieldCheck, Sun, Trash2, Upload } from "lucide-react";

interface SettingsScreenProps {
  session: UserSession;
  settings: AppSettings;
  brand: BrandConfig;
  onChangeSettings: (next: AppSettings) => void;
  onChangeBrand: (next: BrandConfig) => void;
  onOpenActivateModal: () => void;
}

export function SettingsScreen({
  session,
  settings,
  onChangeSettings,
  onOpenActivateModal,
}: SettingsScreenProps) {
  const [newSubject, setNewSubject] = useState("");
  const [storage, setStorage] = useState<StorageSummary | null>(null);
  const [copiedDid, setCopiedDid] = useState(false);
  const [backupNotice, setBackupNotice] = useState("");

  useEffect(() => {
    getStorageSummary().then(setStorage);
  }, []);

  const copyDeviceId = async () => {
    if (!session.deviceId) return;
    await navigator.clipboard.writeText(session.deviceId);
    setCopiedDid(true);
    setTimeout(() => setCopiedDid(false), 1500);
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">PREFERENCES</p>
          <h1 className="text-xl font-extrabold mt-0.5">Settings</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Signed in as <strong>{session.displayName}</strong> ({session.role.toUpperCase()})
          </p>
        </div>

        {session.role === "trial" && (
          <button
            type="button"
            onClick={onOpenActivateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" /> Activate License Code
          </button>
        )}
      </div>

      {/* License & Device Status */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold">License & Device Status</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
            <p className="text-[11px] text-[var(--muted)]">Plan</p>
            <p className="text-sm font-extrabold uppercase mt-0.5">{session.plan || session.role}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
            <p className="text-[11px] text-[var(--muted)]">Expires</p>
            <p className="text-sm font-extrabold mt-0.5">
              {session.expiresAt ? new Date(session.expiresAt).toLocaleDateString() : "Lifetime"}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
            <p className="text-[11px] text-[var(--muted)]">License ID</p>
            <p className="text-xs font-mono font-bold mt-1">{session.licenseId || "Trial Session"}</p>
          </div>
        </div>
        {session.deviceId && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
            <div>
              <p className="text-[11px] text-[var(--muted)]">Device ID</p>
              <p className="font-mono text-xs font-bold break-all">{session.deviceId}</p>
            </div>
            <button
              type="button"
              onClick={copyDeviceId}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] font-semibold cursor-pointer"
            >
              {copiedDid ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedDid ? "Copied" : "Copy Device ID"}
            </button>
          </div>
        )}
      </div>

      {/* Appearance */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold">Appearance</h2>
          <p className="text-xs text-[var(--muted)]">Switch between Light and Dark studio themes on this device.</p>
        </div>
        <button
          type="button"
          onClick={() => onChangeSettings({ ...settings, theme: settings.theme === "light" ? "dark" : "light" })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-bold cursor-pointer"
        >
          {settings.theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          {settings.theme === "dark" ? "Dark Mode" : "Light Mode"}
        </button>
      </div>

      {/* Text Input Mode & Default Language */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
        <h2 className="text-sm font-bold">Text input mode & Sticker language</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-[var(--muted)] mb-1">Text input mode</label>
            <select
              value={settings.typingMode}
              onChange={(e) => onChangeSettings({ ...settings, typingMode: e.target.value as TypingMode })}
              className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            >
              <option value="en">English</option>
              <option value="singlish">Singlish to Sinhala</option>
              <option value="si_kbd">Sinhala Keyboard</option>
              <option value="ta_kbd">Tamil Keyboard</option>
            </select>
          </div>
          <div>
            <label className="block text-[var(--muted)] mb-1">Default sticker language</label>
            <select
              value={settings.defaultDesignLanguage}
              onChange={(e) =>
                onChangeSettings({ ...settings, defaultDesignLanguage: e.target.value as DesignLanguage })
              }
              className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            >
              <option value="English">English</option>
              <option value="Sinhala">Sinhala</option>
              <option value="Tamil">Tamil</option>
              <option value="Sinhala + English">Sinhala + English</option>
            </select>
          </div>
        </div>
      </div>

      {/* Subject Suggestions */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
        <h2 className="text-sm font-bold">Subject suggestions</h2>
        <p className="text-[var(--muted)]">Add custom subjects to show across all sticker designers.</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="e.g. Robotics Club, Drama..."
            className="flex-1 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
          <button
            type="button"
            onClick={() => {
              if (!newSubject.trim()) return;
              onChangeSettings({
                ...settings,
                customSubjects: Array.from(new Set([...settings.customSubjects, newSubject.trim()])),
              });
              setNewSubject("");
            }}
            className="inline-flex items-center gap-1 px-4 h-9 rounded-xl bg-[var(--primary-blue)] text-white font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add subject
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {settings.customSubjects.map((cs) => (
            <span
              key={cs}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-input)] border border-[var(--line-blue)]"
            >
              {cs}
              <button
                type="button"
                onClick={() =>
                  onChangeSettings({
                    ...settings,
                    customSubjects: settings.customSubjects.filter((x) => x !== cs),
                  })
                }
                className="text-rose-500 font-bold cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Local Storage + Full Backup / Restore */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">Local storage &amp; Backup (IndexedDB)</h2>
            {backupNotice && <p className="text-[11px] font-bold text-emerald-600 mt-0.5">{backupNotice}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                const payload = await exportAllDataBackup();
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `zenexis-bloom-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setBackupNotice("Backup downloaded!");
                setTimeout(() => setBackupNotice(""), 2500);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export Backup
            </button>
            <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Restore JSON
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const text = await file.text();
                    const count = await importAllDataBackup(JSON.parse(text));
                    setStorage(await getStorageSummary());
                    setBackupNotice(`Restored ${count} saved items!`);
                  } catch {
                    setBackupNotice("Invalid backup JSON file.");
                  }
                  setTimeout(() => setBackupNotice(""), 3000);
                }}
              />
            </label>
            <button
              type="button"
              onClick={async () => {
                if (confirm("Clear all locally saved designs, templates, CVs, and assets?")) {
                  await idbClearAll();
                  setStorage(await getStorageSummary());
                }
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-300 text-rose-600 font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear local data
            </button>
          </div>
        </div>
        {storage && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              ["Saved Designs", storage.designs],
              ["Custom Templates", storage.customTemplates],
              ["Custom PNGs", storage.customAssets],
              ["Saved CVs", storage.cvs],
              ["Worksheets", storage.worksheets],
              ["Documents", storage.documents],
              ["Notices", storage.notices],
              ["Custom Prints", storage.customPrints],
              ["Number Plates", storage.numberPlates],
              ["Certificates", storage.certificates],
            ].map(([lbl, count]) => (
              <div key={String(lbl)} className="p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
                <p className="text-[11px] text-[var(--muted)]">{lbl}</p>
                <p className="text-base font-extrabold">{count}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Local Fonts */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-2 text-xs">
        <h2 className="text-sm font-bold">Bundled English & Sinhala Fonts</h2>
        <p className="text-[var(--muted)]">
          <strong>English ({ENGLISH_FONTS.length}):</strong> {ENGLISH_FONTS.join(", ")}
        </p>
        <p className="text-[var(--muted)]">
          <strong>Sinhala ({SINHALA_FONTS.length}):</strong> {SINHALA_FONTS.join(", ")}
        </p>
      </div>
    </div>
  );
}
