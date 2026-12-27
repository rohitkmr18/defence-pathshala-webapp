"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, Play, Volume2, VolumeX } from "lucide-react";
import { previewUrl } from "@/app/learn/courses/store-client";

/**
 * Trailer first: loads the course trailer on arrival and plays it muted in a loop, the way a
 * course page should open. One tap restarts it from the beginning with sound and controls.
 */
export default function TrailerPlayer({
  sku,
  kind = "trailer",
  autoPlay = true,
  label,
  className = "",
}: {
  sku: string;
  kind?: "trailer" | "lesson";
  autoPlay?: boolean;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [url, setUrl] = useState<string>();
  const [state, setState] = useState<"idle" | "loading" | "teaser" | "full" | "error">(autoPlay ? "loading" : "idle");

  async function fetchUrl() {
    setState("loading");
    try {
      const u = await previewUrl(sku, kind);
      setUrl(u);
      return u;
    } catch {
      setState("error");
      return null;
    }
  }

  useEffect(() => {
    if (!autoPlay) return;
    let live = true;
    previewUrl(sku, kind)
      .then((u) => {
        if (!live) return;
        setUrl(u);
        setState("teaser");
      })
      .catch(() => live && setState("error"));
    return () => {
      live = false;
    };
  }, [sku, kind, autoPlay]);

  async function watchWithSound() {
    const u = url ?? (await fetchUrl());
    if (!u) return;
    setState("full");
    requestAnimationFrame(() => {
      const v = ref.current;
      if (!v) return;
      v.muted = false;
      v.loop = false;
      v.currentTime = 0;
      void v.play().catch(() => {});
    });
  }

  const full = state === "full";
  return (
    <div className={`relative isolate aspect-video overflow-hidden rounded-2xl bg-ink-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/10 ${className}`}>
      {url && (state === "teaser" || full) ? (
        <video
          ref={ref}
          key={url}
          className="h-full w-full object-cover"
          src={url}
          muted={!full}
          loop={!full}
          autoPlay
          playsInline
          controls={full}
          controlsList="nodownload"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          onError={() => setState("error")}
        />
      ) : (
        <div aria-hidden className="dp-blueprint absolute inset-0" />
      )}
      {!full && (
        <button
          type="button"
          onClick={watchWithSound}
          className="group absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/90 via-ink/20 to-transparent p-4 text-left text-white focus-visible:outline-2 focus-visible:outline-brass-soft sm:p-5"
          aria-label={`${label}, play with sound`}
        >
          <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-xl ring-8 ring-white/15 transition-transform group-hover:scale-105 sm:size-20">
            {state === "loading" ? <Loader2 className="size-7 animate-spin" aria-hidden /> : <Play className="ml-1 size-7 fill-current sm:size-8" aria-hidden />}
          </span>
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">{kind === "trailer" ? "Course trailer" : "Free lesson"}</span>
              <span className="mt-0.5 block text-sm font-extrabold sm:text-base">{state === "error" ? "Preview unavailable. Tap to retry." : label}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur">
              {state === "teaser" ? <VolumeX className="size-3.5" aria-hidden /> : <Volume2 className="size-3.5" aria-hidden />}
              {state === "teaser" ? "Tap for sound" : "Play"}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
