"use client";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Maximize2, Minus, Plus, X } from "lucide-react";

const MAX = 4;
/** On a phone the reader opens at this zoom, so the sheet's body text is readable straight away. */
const PHONE_ZOOM = 2;
const control = "grid size-11 shrink-0 place-items-center rounded-xl text-white hover:bg-white/10 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-white";

type Spot = { page: number; x: number; y: number };

/**
 * Revision sheet pages. They are A4 images, too small to read across a phone, so tapping one opens
 * a full-screen reader at that spot: pinch, double-tap or the buttons zoom, one finger moves around.
 */
export default function SheetReader({ pages, title, numbered = false }: { pages: string[]; title: string; numbered?: boolean }) {
  const [spot, setSpot] = useState<Spot>();
  const label = (i: number) => `${title} revision sheet, page ${i + 1}`;
  const openAt = (page: number) => (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    // A keyboard press has no position: start at the top left of the page.
    setSpot(e.detail === 0 ? { page, x: 0, y: 0 } : { page, x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  };
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setSpot({ page: 0, x: 0, y: 0 })}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-ink hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-blue-700">
        <Maximize2 aria-hidden className="size-4" /> Read full screen
      </button>
      {pages.map((src, i) => (
        <figure key={src} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <button type="button" onClick={openAt(i)} aria-label={`Zoom in on page ${i + 1}`} className="block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700">
            <img className="w-full" src={src} alt={label(i)} loading={i ? "lazy" : "eager"} />
          </button>
          {numbered && <figcaption className="border-t border-slate-100 px-4 py-2 text-right font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">Page {i + 1} of {pages.length}</figcaption>}
        </figure>
      ))}
      {spot && <Reader pages={pages} title={title} label={label} spot={spot} onClose={() => setSpot(undefined)} />}
    </div>
  );
}

function Reader({ pages, title, label, spot, onClose }: { pages: string[]; title: string; label: (i: number) => string; spot: Spot; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const scale = useRef(1);
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(spot.page);

  /** Zoom to `next`, keeping the point at (fx, fy) in the view where it is. */
  const zoomTo = useCallback((next: number, fx?: number, fy?: number) => {
    const v = view.current, s = sheet.current;
    if (!v || !s) return;
    const x = fx ?? v.clientWidth / 2, y = fy ?? v.clientHeight / 2;
    const px = (v.scrollLeft + x - s.offsetLeft) / s.offsetWidth;
    const py = (v.scrollTop + y - s.offsetTop) / s.offsetHeight;
    scale.current = Math.min(MAX, Math.max(1, next));
    s.style.width = `${Math.min(v.clientWidth, 900) * scale.current}px`;
    v.scrollLeft = px * s.offsetWidth + s.offsetLeft - x;
    v.scrollTop = py * s.offsetHeight + s.offsetTop - y;
    setZoom(scale.current);
  }, []);

  useEffect(() => {
    const d = dialog.current, v = view.current, s = sheet.current;
    if (!d || !v || !s) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    d.showModal();
    v.focus(); // so the arrow keys scroll the sheet

    zoomTo(v.clientWidth < 640 ? PHONE_ZOOM : 1);
    const target = s.children[spot.page] as HTMLElement;
    v.scrollLeft = s.offsetLeft + spot.x * target.offsetWidth - (spot.x ? v.clientWidth / 2 : 0);
    v.scrollTop = target.offsetTop + spot.y * target.offsetHeight - (spot.y ? v.clientHeight / 2 : 0);

    let pinch: { gap: number; from: number } | undefined;
    const gapOf = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const at = (x: number, y: number) => { const r = v.getBoundingClientRect(); return [x - r.left, y - r.top] as const; };
    const start = (e: TouchEvent) => { pinch = e.touches.length === 2 ? { gap: gapOf(e.touches), from: scale.current } : undefined; };
    const move = (e: TouchEvent) => {
      if (!pinch || e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      const [a, b] = [e.touches[0], e.touches[1]];
      zoomTo(pinch.from * (gapOf(e.touches) / pinch.gap), ...at((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2));
    };
    // A trackpad pinch arrives as a wheel event with ctrlKey set.
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      zoomTo(scale.current * Math.exp(-e.deltaY / 200), ...at(e.clientX, e.clientY));
    };
    const scrolled = () => {
      const middle = v.scrollTop + v.clientHeight / 2;
      const i = [...s.children].findLastIndex((c) => (c as HTMLElement).offsetTop <= middle);
      setPage(Math.max(0, i));
    };
    // Turning the phone sideways gives the page the whole width.
    const resized = () => zoomTo(scale.current);
    v.addEventListener("touchstart", start, { passive: true });
    v.addEventListener("touchmove", move, { passive: false });
    v.addEventListener("wheel", wheel, { passive: false });
    v.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("resize", resized);
    return () => {
      root.style.overflow = overflow;
      v.removeEventListener("touchstart", start);
      v.removeEventListener("touchmove", move);
      v.removeEventListener("wheel", wheel);
      v.removeEventListener("scroll", scrolled);
      window.removeEventListener("resize", resized);
    };
  }, [spot, zoomTo]);

  return (
    <dialog ref={dialog} aria-label={`${title} revision sheet`} onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "+" || e.key === "=") zoomTo(scale.current + 0.5);
        else if (e.key === "-") zoomTo(scale.current - 0.5);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none flex-col overflow-hidden bg-ink p-0 text-white open:flex">
      <div className="flex shrink-0 items-center gap-1 px-2 pb-1 pt-[calc(.25rem+env(safe-area-inset-top))]">
        <p className="min-w-0 flex-1 truncate pl-2 text-sm font-extrabold">{title}<span className="block text-xs font-semibold text-slate-300" aria-live="polite">Page {page + 1} of {pages.length}</span></p>
        <button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => zoomTo(zoom - 0.5)} className={control}><Minus aria-hidden className="size-5" /></button>
        <span className="w-12 text-center font-mono text-xs font-bold tabular-nums">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Zoom in" disabled={zoom >= MAX} onClick={() => zoomTo(zoom + 0.5)} className={control}><Plus aria-hidden className="size-5" /></button>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className={control}><X aria-hidden className="size-5" /></button>
      </div>
      {/* touch-action keeps one-finger scrolling native and leaves the pinch to the reader. */}
      <div ref={view} tabIndex={0} aria-label="Sheet pages, scroll to read"
        onDoubleClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); zoomTo(scale.current > 1 ? 1 : 2.5, e.clientX - r.left, e.clientY - r.top); }}
        className="relative min-h-0 flex-1 touch-pan-x touch-pan-y overflow-auto overscroll-contain bg-slate-700 focus-visible:outline-none">
        <div ref={sheet} className="mx-auto">
          {/* The A4 ratio holds each page's place until it loads, so the reader opens at the right one. */}
          {pages.map((src, i) => <img key={src} className="mb-2 block w-full bg-white [aspect-ratio:auto_210/297]" src={src} alt={label(i)} loading="lazy" />)}
        </div>
      </div>
    </dialog>
  );
}
