"use client";

import React from "react";

export function BookshopLogoIcon({ className = "w-9 h-9" }: { className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/brand/zenexis-icon.png"
      alt="Zenexis Bloom icon"
      width={64}
      height={64}
      draggable={false}
      className={`${className} object-contain rounded-full select-none zb-protect-media`}
    />
  );
}

export function StudioMarkIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/brand/zenexis-icon.png"
      alt="Zenexis Bloom"
      width={48}
      height={48}
      draggable={false}
      className={`${className} object-contain rounded-full select-none zb-protect-media`}
    />
  );
}

export function ZenexisLogo({
  className = "h-7 w-auto",
  variant = "auto",
}: {
  className?: string;
  variant?: "auto" | "light" | "dark";
}) {
  if (variant === "light") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/brand/zenexis-logo-light.png"
        alt="Zenexis"
        draggable={false}
        className={`${className} object-contain select-none zb-protect-media`}
      />
    );
  }
  if (variant === "dark") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/brand/zenexis-logo.png"
        alt="Zenexis"
        draggable={false}
        className={`${className} object-contain select-none zb-protect-media`}
      />
    );
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/zenexis-logo.png"
        alt="Zenexis"
        draggable={false}
        className={`${className} zb-logo-for-light object-contain select-none zb-protect-media`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/zenexis-logo-light.png"
        alt="Zenexis"
        draggable={false}
        className={`${className} zb-logo-for-dark object-contain select-none zb-protect-media`}
      />
    </>
  );
}
