"use client";

import React from "react";

export function BookshopLogoIcon({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#E8F2EC" />
      <path
        d="M32 14C28.5 19.5 26 24.5 26 29.5C26 33 28.7 36 32 36C35.3 36 38 33 38 29.5C38 24.5 35.5 19.5 32 14Z"
        fill="#397B68"
      />
      <path d="M18 22C18 28 21.5 33 26.5 35C24.5 31 24 26.5 25 22C22 21 19.5 21 18 22Z" fill="#63A38E" />
      <path d="M46 22C46 28 42.5 33 37.5 35C39.5 31 40 26.5 39 22C42 21 44.5 21 46 22Z" fill="#63A38E" />
      <path
        d="M13 38C19 36 26 37.5 32 41C38 37.5 45 36 51 38V49C45 47 38 48.5 32 52C26 48.5 19 47 13 49V38Z"
        fill="#1F63B9"
      />
      <path d="M32 41V52" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function StudioMarkIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0F243D" />
      <path d="M18 20H46L24 44H46" stroke="#34D399" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="46" cy="20" r="4" fill="#F59E0B" />
    </svg>
  );
}
