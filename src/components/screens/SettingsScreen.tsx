"use client";

import React, { useEffect, useState } from "react";
import {
  AccountRecord,
  deleteCustomAccount,
  generateLicenseKey,
  getCustomAccounts,
  saveBrandConfig,
  saveCustomAccount,
} from "@/lib/accounts";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { StorageSummary, getStorageSummary, idbClearAll } from "@/lib/storage";
import { AppSettings, BrandConfig, DesignLanguage, TypingMode, UserSession } from "@/lib/types";
import { KeyRound, Moon, Plus, Save, Shield, Sun, Trash2, UserPlus } from "lucide-react";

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
  brand,
  onChangeSettings,
  onChangeBrand,
  onOpenActivateModal,
}: SettingsScreenProps) {
  const [newSubject, setNewSubject] = useState("");
  const [storage, setStorage] = useState<StorageSummary | null>(null);
  const [brandDraft, setBrandDraft] = useState<BrandConfig>(brand);
  const [keyTag, setKeyTag] = useState("SHOP");
  const [generatedKey, setGeneratedKey] = useState("");
  const [customAccs, setCustomAccs] = useState<AccountRecord[]>([]);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"full" | "trial">("full");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    getStorageSummary().then(setStorage);
    setCustomAccs(getCustomAccounts());
  }, []);

  const showAdminTools = session.role === "admin";

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">PREFERENCES</p>
          <h1 className="text-xl font-extrabold mt-0.5">Settings</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Signed in as <strong>{session.username}</strong> ({session.role.toUpperCase()})
            {session.activatedKey && ` · Key: ${session.activatedKey}`}
          </p>
        </div>

        {session.role === "trial" && (
          <button
            type="button"
            onClick={onOpenActivateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" /> Activate License Key
          </button>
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

      {/* Local Storage */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Local storage (IndexedDB)</h2>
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

      {/* Seller / Admin White-Label & License Key Manager */}
      {showAdminTools && (
        <div className="rounded-2xl bg-[var(--surface)] border-2 border-[var(--brand)] p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--brand)]" />
            <h2 className="text-sm font-bold">Seller White-Label & Customer License Manager (Admin)</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={brandDraft.brandName}
              onChange={(e) => setBrandDraft({ ...brandDraft, brandName: e.target.value })}
              placeholder="Brand Name"
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
            <input
              type="text"
              value={brandDraft.phone}
              onChange={(e) => setBrandDraft({ ...brandDraft, phone: e.target.value })}
              placeholder="Support Phone"
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
            <input
              type="text"
              value={brandDraft.whatsapp}
              onChange={(e) => setBrandDraft({ ...brandDraft, whatsapp: e.target.value })}
              placeholder="WhatsApp (9477...)"
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
            <input
              type="number"
              value={brandDraft.promoPrice}
              onChange={(e) => setBrandDraft({ ...brandDraft, promoPrice: Number(e.target.value) || 0 })}
              placeholder="Your Selling Price (Rs.)"
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={brandDraft.enableTrialMode}
                onChange={(e) => setBrandDraft({ ...brandDraft, enableTrialMode: e.target.checked })}
              />
              Enable Trial Lock for T123 Demo Account
            </label>
            <button
              type="button"
              onClick={() => {
                saveBrandConfig(brandDraft);
                onChangeBrand(brandDraft);
                setSavedMsg("Brand settings updated!");
                setTimeout(() => setSavedMsg(""), 2000);
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save Brand Config
            </button>
          </div>
          {savedMsg && <p className="text-emerald-600 font-bold">{savedMsg}</p>}

          {/* Generate Customer License Key */}
          <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
            <p className="font-bold">Generate Customer License Key (unlocks any T123 demo account)</p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={4}
                value={keyTag}
                onChange={(e) => setKeyTag(e.target.value.toUpperCase())}
                placeholder="4-char tag"
                className="w-28 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 font-mono uppercase"
              />
              <button
                type="button"
                onClick={() => setGeneratedKey(generateLicenseKey(keyTag))}
                className="px-4 h-9 rounded-xl bg-[var(--primary-blue)] text-white font-bold cursor-pointer"
              >
                Generate Key
              </button>
              {generatedKey && (
                <span className="h-9 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 flex items-center font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {generatedKey}
                </span>
              )}
            </div>
          </div>

          {/* Add Custom User Account */}
          <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
            <p className="font-bold">Create Customer Login Account (saved in this browser)</p>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Username"
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password"
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as "full" | "trial")}
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
              >
                <option value="full">Full Access</option>
                <option value="trial">Trial Demo</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!newUsername.trim() || !newPassword) return;
                  saveCustomAccount({
                    username: newUsername.trim(),
                    password: newPassword,
                    displayName: `${brandDraft.brandName} (${newUsername.trim()})`,
                    role: newRole,
                  });
                  setCustomAccs(getCustomAccounts());
                  setNewUsername("");
                  setNewPassword("");
                }}
                className="inline-flex items-center gap-1 px-4 h-9 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" /> Add Account
              </button>
            </div>
            {customAccs.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {customAccs.map((a) => (
                  <span
                    key={a.username}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]"
                  >
                    <strong>{a.username}</strong> ({a.role})
                    <button
                      type="button"
                      onClick={() => {
                        deleteCustomAccount(a.username);
                        setCustomAccs(getCustomAccounts());
                      }}
                      className="text-rose-500 font-bold"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
