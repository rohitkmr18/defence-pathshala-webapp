"use client";

import { useId, useRef, useState } from "react";
import { Maximize2, ZoomIn } from "lucide-react";

type Props = { attemptId: string; position: number; alt: string };
const actionClass = "inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

/** The server authorizes the attempt and sanitizes the SVG. Always load it as an image. */
export default function SectionalDiagram({ attemptId, position, alt }: Props) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [inlineError, setInlineError] = useState(false);
  const [largeError, setLargeError] = useState(false);
  const [revision, setRevision] = useState(0);
  const src = `/api/sectionals?attempt=${encodeURIComponent(attemptId)}&diagram=${position}${revision ? "&retry=" + revision : ""}`;

  function show() {
    const modal = dialog.current;
    if (!modal || modal.open) return;
    setOpen(true);
    setZoom(false);
    setLargeError(false);
    modal.showModal();
  }
  function retry() {
    setInlineError(false);
    setLargeError(false);
    setRevision(n => n + 1);
  }
  return (
    <figure className="my-3 min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
      {inlineError ? (
        <div className="flex flex-wrap items-center gap-2">
          <p role="status" className="text-sm text-slate-700">The diagram couldn’t load.</p>
          <button type="button" className={actionClass} onClick={retry}>Retry diagram</button>
        </div>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- This owner-scoped endpoint needs browser cookies; do not optimize or inline. */}
          <img key={src} className="mx-auto block h-auto max-h-80 max-w-full rounded-lg bg-white object-contain" alt={alt} src={src} loading="lazy" onError={() => setInlineError(true)} />
          <figcaption className="mt-2 flex justify-end">
            <button ref={trigger} type="button" className={actionClass} onClick={show}>
              <Maximize2 className="size-4" aria-hidden /> Enlarge diagram
            </button>
          </figcaption>
        </>
      )}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto max-h-[85dvh] w-11/12 max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-ink shadow-xl backdrop:bg-black/60"
        onClose={() => { setOpen(false); trigger.current?.focus(); }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id={titleId} className="text-base font-bold">Diagram for question {position}</h3>
          <button type="button" className={actionClass} onClick={() => dialog.current?.close()}>Close diagram</button>
        </div>
        {open && (largeError ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p role="status" className="text-sm text-slate-700">The diagram couldn’t load.</p>
            <button type="button" className={actionClass} onClick={retry}>Retry diagram</button>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm text-slate-700">Zoom in, then swipe or scroll to inspect the diagram.</p>
            <button type="button" className={`my-2 ${actionClass}`} aria-pressed={zoom} onClick={() => {
              scrollArea.current?.scrollTo(0, 0);
              setZoom(value => !value);
            }}>
              <ZoomIn className="size-4" aria-hidden /> {zoom ? "Fit diagram" : "Zoom in"}
            </button>
            <div ref={scrollArea} tabIndex={0} aria-label="Scrollable diagram" role="region" className="max-h-[58dvh] overflow-auto rounded-lg border border-slate-200 focus-visible:outline-2 focus-visible:outline-blue-700">
              {/* eslint-disable-next-line @next/next/no-img-element -- Keep the owner-authorized, sanitized image request on this origin. */}
              <img key={src} className={zoom ? "block h-auto w-[max(150%,56rem)] max-w-none" : "mx-auto block h-auto max-w-full"} alt={alt} src={src} onError={() => setLargeError(true)} />
            </div>
          </>
        ))}
      </dialog>
    </figure>
  );
}
