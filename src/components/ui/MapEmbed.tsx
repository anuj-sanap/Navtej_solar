"use client";

import { useState } from "react";
import { MapPinIcon } from "@/components/icons/ServiceIcons";

type MapEmbedProps = {
  title: string;
  className: string;
};

export function MapEmbed({ title, className }: MapEmbedProps) {
  const [showMap, setShowMap] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-sky-100 via-slate-100 to-emerald-100 ${className}`}>
      {showMap ? (
        <iframe
          title={title}
          src="https://maps.google.com/maps?q=Nashik,%20Maharashtra,%20India&t=&z=12&ie=UTF8&iwloc=&output=embed"
          className="h-full w-full border-0"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
          <MapPinIcon className="h-8 w-8 text-brand-primary" />
          <p className="text-sm font-bold text-brand-primary">Nashik, Maharashtra</p>
          <button
            type="button"
            onClick={() => setShowMap(true)}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-primary px-5 text-sm font-bold text-white hover:bg-brand-primary-hover"
          >
            Show map
          </button>
        </div>
      )}
    </div>
  );
}
