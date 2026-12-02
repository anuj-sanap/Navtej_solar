"use client";

import Image from "next/image";
import { useState } from "react";

type SiteLogoProps = {
  src?: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  className?: string;
};

const FALLBACK_LOGO = "/navtej-logo.jpeg";

export function SiteLogo({
  src = FALLBACK_LOGO,
  alt,
  width,
  height,
  sizes,
  className,
}: SiteLogoProps) {
  const [imageSrc, setImageSrc] = useState(src);
  const isSvg = imageSrc.toLowerCase().endsWith(".svg");

  return (
    <Image
      src={imageSrc}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      unoptimized={isSvg}
      onError={() => {
        if (imageSrc !== FALLBACK_LOGO) setImageSrc(FALLBACK_LOGO);
      }}
    />
  );
}
