"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { initials } from "@/utils/format";

interface BusinessLogoProps {
  /** Image URL — a file in /public (e.g. /brand/logo.png) or an uploaded data URL. */
  logo: string | null;
  name: string;
  className?: string;
}

type LoadState = "loading" | "loaded" | "error";

/**
 * The business logo. A monogram of the business name (e.g. "AC" for
 * Al Ameen Computers) shows until the image has loaded, and stays if the
 * image is missing — so a broken image is never displayed.
 */
export function BusinessLogo({ logo, name, className }: BusinessLogoProps) {
  const [state, setState] = useState<{ src: string | null; status: LoadState }>({ src: logo, status: "loading" });
  const imageRef = useRef<HTMLImageElement>(null);

  // Reset when the logo changes (e.g. a new upload).
  if (state.src !== logo) setState({ src: logo, status: "loading" });

  // Cached images can finish before React attaches its load/error handlers.
  useEffect(() => {
    const image = imageRef.current;
    if (!image || !logo || !image.complete) return;
    setState({ src: logo, status: image.naturalWidth > 0 ? "loaded" : "error" });
  }, [logo]);

  const loaded = state.status === "loaded";
  const showImage = Boolean(logo) && state.status !== "error";

  return (
    <span
      role="img"
      aria-label={`${name} logo`}
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary text-[0.8rem] font-bold tracking-tight text-primary-foreground",
        className,
        loaded && "bg-white ring-1 ring-foreground/10",
      )}
    >
      {loaded ? null : <span aria-hidden>{initials(name)}</span>}
      {showImage && logo ? (
        // A local file or data URL; next/image adds nothing for a tiny logo.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imageRef}
          src={logo}
          alt=""
          onLoad={() => setState({ src: logo, status: "loaded" })}
          onError={() => setState({ src: logo, status: "error" })}
          className={cn("absolute inset-0 size-full object-cover", !loaded && "opacity-0")}
        />
      ) : null}
    </span>
  );
}
