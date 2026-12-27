"use client";

import React, { useId, useState } from "react";
import { SINHALA_QUICK_KEYS, TAMIL_QUICK_KEYS, singlishToSinhala } from "@/lib/singlish";
import { TypingMode } from "@/lib/types";
import { Keyboard } from "lucide-react";

interface TextInputFieldProps {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  typingMode: TypingMode;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  className?: string;
}

export function TextInputField({
  label,
  value,
  onChange,
  typingMode,
  placeholder,
  multiline = false,
  rows = 3,
  className = "",
}: TextInputFieldProps) {
  const fieldId = useId();
  const [showVirtualKeys, setShowVirtualKeys] = useState(false);
  const [showSinhalaInsert, setShowSinhalaInsert] = useState(false);

  const handleChange = (raw: string) => {
    if (typingMode === "singlish") {
      // Convert completed space-terminated words or live preview
      // Keep cursor fluid: convert when trailing space or convert whole string cleanly
      if (raw.endsWith(" ")) {
        onChange(singlishToSinhala(raw));
      } else {
        onChange(raw);
      }
    } else {
      onChange(raw);
    }
  };

  const applySinglishNow = () => {
    onChange(singlishToSinhala(value));
  };

  const keys = typingMode === "ta_kbd" ? TAMIL_QUICK_KEYS : SINHALA_QUICK_KEYS;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={fieldId} className="text-xs font-medium text-[var(--muted)]">{label}</label>
          <div className="flex items-center gap-1.5">
            {typingMode === "singlish" && value && /[A-Za-z]/.test(value) && (
              <button
                type="button"
                onClick={applySinglishNow}
                className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--brand-soft)] text-[var(--brand-dark)] hover:opacity-90 cursor-pointer"
              >
                Convert → සිංහල
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSinhalaInsert((s) => !s)}
              title="අකුරු හා පිල්ලම් (Alt + S)"
              className={`text-[11px] font-semibold px-2 py-0.5 rounded border cursor-pointer ${
                showSinhalaInsert
                  ? "bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand-dark)]"
                  : "bg-[var(--surface-input)] border-[var(--line-blue)] text-[var(--ink)] hover:border-[var(--primary-blue)]"
              }`}
            >
              අ Insert
            </button>
            {(typingMode === "si_kbd" || typingMode === "ta_kbd") && (
              <button
                type="button"
                onClick={() => setShowVirtualKeys((s) => !s)}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--surface-input)] border border-[var(--line-blue)] hover:border-[var(--primary-blue)] cursor-pointer"
              >
                <Keyboard className="w-3 h-3" />
                {showVirtualKeys ? "Hide keys" : "Keyboard"}
              </button>
            )}
          </div>
        </div>
      )}

      {multiline ? (
        <textarea
          id={fieldId}
          name={fieldId}
          rows={rows}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={() => {
            if (typingMode === "singlish" && /[A-Za-z]/.test(value)) {
              onChange(singlishToSinhala(value));
            }
          }}
          placeholder={placeholder}
          className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary-blue)]"
        />
      ) : (
        <input
          id={fieldId}
          name={fieldId}
          type="text"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={() => {
            if (typingMode === "singlish" && /[A-Za-z]/.test(value)) {
              onChange(singlishToSinhala(value));
            }
          }}
          placeholder={placeholder}
          className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary-blue)]"
        />
      )}

      {typingMode === "singlish" && value && /[A-Za-z]/.test(value) && (
        <div className="text-[11px] text-[var(--brand)] flex items-center justify-between px-1">
          <span>Preview: {singlishToSinhala(value)}</span>
          <span className="text-[var(--muted)]">Space / blur converts</span>
        </div>
      )}

      {showSinhalaInsert && (
        <div className="p-2 rounded-xl border border-[var(--brand)]/40 bg-[var(--surface)] space-y-1">
          <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
            <span>සිංහල අකුරු හා පිල්ලම් (Alt + S)</span>
            <button type="button" onClick={() => setShowSinhalaInsert(false)} className="hover:text-[var(--ink)] cursor-pointer">
              Close
            </button>
          </div>
          <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto">
            {SINHALA_QUICK_KEYS.map((ch) => (
              <button
                key={`si-ins-${ch}`}
                type="button"
                onClick={() => onChange(value + ch)}
                className="px-2 py-1 text-xs rounded border border-[var(--line-blue)] bg-[var(--surface-input)] hover:bg-[var(--brand-soft)] cursor-pointer"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}

      {showVirtualKeys && (typingMode === "si_kbd" || typingMode === "ta_kbd") && (
        <div className="p-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] flex flex-wrap gap-1 max-h-28 overflow-y-auto">
          {keys.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => onChange(value + ch)}
              className="px-2 py-1 text-xs rounded border border-[var(--line-blue)] bg-[var(--surface-input)] hover:bg-[var(--brand-soft)]"
            >
              {ch}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
