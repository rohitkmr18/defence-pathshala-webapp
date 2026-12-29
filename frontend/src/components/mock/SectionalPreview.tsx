"use client";

import Link from "@/components/common/AppLink";
import { CDS_DIAGNOSTIC_SUBJECT } from "@/lib/mock/cds-diagnostic";
import { encodePaidMockIntent, mockIntentHref, normalizeSectionalTopic, optionalBankGk, parsePaidMockIntent, sectionalCatalogue as catalogue, sectionalCoinCost, sectionalExamLabels, sectionalMixed as mixed, walletIntentHref, welcomeIntentHref, type SectionalExam as Exam, type SectionalMockIntent, type SectionalPool as Pool } from "@/lib/mock/paid-mock-intent";
import { authUrl } from "@/lib/auth-redirect";
import { useRouter } from "next/navigation";
import { recordSectionalStage } from "@/lib/mock/paid-growth-events";
import { clearSectionalRecommendation, recordSectionalRecommendationPreview, recordSectionalRecommendationStarted } from "@/lib/mock/sectional-recommendation-events";
import SectionalAttemptHistory, { type SectionalHistoryEntry } from "./SectionalAttemptHistory";
import MathText from "@/components/common/MathText";
import SectionalQuestionText from "./SectionalQuestionText";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, Clock3, Coins, Layers3, ListChecks, ShieldCheck, Target } from "lucide-react";

const exams = Object.values(sectionalExamLabels);
type PoolOrder = { exam:string; subject:string; topic:string; kind:"mixed" | "topic" | "subject" };
type GuestStock = { guest: true; order: PoolOrder[] };
type PoolStock = { exam: string; subject: string; topic: string; kind: "mixed" | "topic"; total: number; available: number; sets?: string[] };
type ReviewSet = { setId: string; questions: {id: string; position: number; stem: string; options: Record<"A"|"B"|"C"|"D", string>; passage?: string; visualAlt?: string }[] };
type Stock = { adminFree?: boolean; order?: PoolOrder[]; layoutOnly?: boolean; canReview?: boolean; history?: SectionalHistoryEntry[]; balance: number; pools: PoolStock[]; canStart?: boolean };
export default function SectionalPreview({ learnerPreview = false, cdsDiagnostic = false, initialIntent, initialFocus, welcomeAvailable = false, welcomeOffer }: { learnerPreview?: boolean; cdsDiagnostic?: boolean; initialIntent?: SectionalMockIntent; initialFocus?: { exam: Exam; paperIndex: 0 | 1 }; welcomeAvailable?: boolean; welcomeOffer?: ReactNode }) {
  const router = useRouter();
  const [exam, setExam] = useState<Exam>(initialIntent ? sectionalExamLabels[initialIntent.exam] : cdsDiagnostic ? "CDS" : initialFocus?.exam ?? "NDA");
  const [paperIndex, setPaperIndex] = useState<number>(initialIntent?.paper ?? (cdsDiagnostic ? 0 : initialFocus?.paperIndex ?? 0));
  const [category, setCategory] = useState(initialIntent ? (initialIntent.exam === "NDA" && initialIntent.paper === 0 ? initialIntent.topic : initialIntent.subject) : cdsDiagnostic ? CDS_DIAGNOSTIC_SUBJECT : "");
  const [topic, setTopic] = useState(initialIntent && !(initialIntent.exam === "NDA" && initialIntent.paper === 0) ? initialIntent.topic : "");
  const [choice, setChoice] = useState<number | null>(initialIntent?.count ?? (cdsDiagnostic ? 25 : null));
  const [previewConfirmed, setPreviewConfirmed] = useState(false);
  const [requestBusy, setRequestBusy] = useState(false);
  const requestInFlight = useRef(false);
  const [notice, setNotice] = useState("");
  const [recharge, setRecharge] = useState(false);
  const [reviewSet, setReviewSet] = useState<ReviewSet | null>(null);
  const [reviewId, setReviewId] = useState("");
  const [reviewPosition, setReviewPosition] = useState(1);
  const [reviewBusy, setReviewBusy] = useState(false);
  const reviewRequest = useRef(0);
  const [inventory, setInventory] = useState<Stock | GuestStock | "offline" | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/sectionals", { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (response.status === 401) {
          const value = await response.json().catch(() => ({})) as { order?:PoolOrder[] };
          return {guest:true,order:Array.isArray(value.order)?value.order:[]} as GuestStock;
        }
        if (!response.ok) return "offline" as const;
        const raw = await response.json() as Stock;
        return Array.isArray(raw.pools) && Number.isFinite(raw.balance) ? raw : "offline" as const;
      })
      .then(value => { if (!controller.signal.aborted) setInventory(value); })
      .catch(() => { if (!controller.signal.aborted) setInventory("offline"); });
    return () => controller.abort();
  }, []);
  const papers = catalogue[exam];
  const basePaper = papers[paperIndex];
  const examCode = exam === "CAPF (AC)" ? "CAPF" : exam;
  const subjectLabel = exam === "NDA" && paperIndex === 0 ? "Mathematics" : category;
  const topicLabel = normalizeSectionalTopic(topic);
  const inventoryData = inventory && typeof inventory === "object" && !("guest" in inventory) ? inventory : null;
  const guest = inventory && typeof inventory === "object" && "guest" in inventory ? inventory : null;
  const isMath = exam === "NDA" && paperIndex === 0;
  const browserOrder = inventoryData?.order ?? guest?.order ?? [];
  // Keep new Bank A subjects hidden until the selected release actually contains them.
  const additionalBankGk = examCode === "CDS" || examCode === "CAPF"
    ? optionalBankGk.filter((subject) => {
        const matches = (row: PoolOrder) => row.exam === examCode && row.subject === subject &&
          row.topic === subject && row.kind === "mixed";
        return browserOrder.some(matches) || !!inventoryData?.pools.some((row) => row.total > 0 && matches(row));
      }).map(mixed)
    : [];
  const paper = additionalBankGk.length
    ? { ...basePaper, pools: [...basePaper.pools, ...additionalBankGk] }
    : basePaper;
  const pool = paper.pools.find((entry) => entry.category === category);
  function rankFor(entry:Pool, focus="") {
    const subject = isMath ? "Mathematics" : entry.category;
    const topic = normalizeSectionalTopic(focus) || entry.category;
    const kind = entry.mixed && !focus ? "mixed" : "topic";
    const matches=(row:PoolOrder)=>row.exam===examCode && row.subject===subject && row.topic===topic && row.kind===kind;
    const index=browserOrder.findIndex(matches);
    if (browserOrder.length) return index<0 ? -10000 : -index;
    return inventoryData?.pools.find(matches)?.available ?? 0;
  }
  function subjectRank(entry:Pool) {
    if(isMath) return rankFor(entry);
    const index = browserOrder.findIndex(row=>row.exam===examCode && row.subject===entry.category && row.kind==="subject");
    if(browserOrder.length) return index<0 ? -10000 : -index;
    return inventoryData?.pools.filter(row=>row.exam===examCode&&row.subject===entry.category).reduce((sum,row)=>sum+row.available,0) ?? 0;
  }
  const rankedPools = [...paper.pools].sort((a,b)=>subjectRank(b)-subjectRank(a));
  const focusChoices = pool?.topics ? [
    ...(pool.mixed ? [{value:"",label:"Mixed topics"}] : []),
    ...pool.topics.map(value=>({value,label:value})),
  ].sort((a,b)=>rankFor(pool,b.value)-rankFor(pool,a.value)) : [];
  const stock = inventoryData && pool ?
    inventoryData.pools.find(row => row.exam === examCode && row.subject === subjectLabel &&
      row.topic === (topicLabel || category) && row.kind === (pool.mixed && !topicLabel ? "mixed" : "topic")) : undefined;
  const sizes = [
    { questions: 25, coins: sectionalCoinCost(25), title: "Quick practice", description: "A focused set to sharpen one area." },
    { questions: 50, coins: sectionalCoinCost(50), title: "Extended practice", description: "More questions to build consistency." },
  ];
  const canStart = !!inventoryData?.canStart;
  const price = sectionalCoinCost(choice === 25 ? 25 : 50);
  const selectedRaw = choice === null ? "" : encodePaidMockIntent({
    kind: "sectional", exam: examCode, paper: paperIndex === 1 ? 1 : 0, subject: subjectLabel, topic: isMath ? category : topic, count: choice === 25 ? 25 : 50,
  });
  const validIntent = parsePaidMockIntent(selectedRaw);
  const selectedIntent = validIntent?.kind === "sectional" ? validIntent : null;
  const selectedHref = selectedIntent ? mockIntentHref(selectedIntent) : null;
  const walletHref = selectedIntent ? walletIntentHref(selectedIntent, "recharge") : "/dashboard/wallet";
  useEffect(() => {
    // The preselected destination has rendered; the marker must match the original tap.
    if (initialIntent) recordSectionalRecommendationPreview(initialIntent);
  }, [initialIntent]);
  useEffect(() => {
    // Next supports a shallow native history update; retain the selection for the welcome banner,
    // refresh and share. This changes neither the selected set nor the server start action.
    const url = new URL(window.location.href);
    if (url.pathname !== "/mock-tests" || url.searchParams.get("mode") !== "sectional") return;
    if (selectedRaw && parsePaidMockIntent(selectedRaw)) url.searchParams.set("intent", selectedRaw);
    else url.searchParams.delete("intent");
    if (url.pathname + url.search + url.hash !== location.pathname + location.search + location.hash) {
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }, [selectedRaw]);
  const adminFree = !learnerPreview && canStart && inventoryData?.adminFree === true;
  const needsCoins = !learnerPreview && !adminFree && !!inventoryData && inventoryData.balance < price;
  const confirmed = stock && choice !== null && stock.available >= choice / 25;
  const savedSelectionUnavailable = !!initialIntent && !!inventoryData && !!selectedIntent &&
    encodePaidMockIntent(initialIntent) === selectedRaw && !confirmed;
  const layoutOnly = !learnerPreview && !!inventoryData?.layoutOnly;
  const canReview = !!inventoryData?.canReview;
  const batchIds = stock?.sets ?? [];
  const attempts = inventoryData?.history ?? [];
  const mathPaper = exam === "NDA" && paperIndex === 0;
  const inDiagnostic = cdsDiagnostic && exam === "CDS" && category === CDS_DIAGNOSTIC_SUBJECT && !topic && choice === 25;
  const areaLabel = mathPaper ? "Maths topic" : "Subject";
  const selectableArea = category ? (topic || category) : "";
  const modeLabel = pool?.mixed && !topic ? "Mixed topics" : "Topic practice";
  const currentQuestion = reviewSet?.questions[reviewPosition - 1];
  function clearPurchase(preserveRecommendation = false) { if (!preserveRecommendation) clearSectionalRecommendation(); setPreviewConfirmed(false); setChoice(null); setNotice(""); setRecharge(false); setReviewId(""); setReviewSet(null); setReviewBusy(false); reviewRequest.current++; }
  async function openReview() {
    const id = reviewId || batchIds[0];
    if (!canReview || !id || reviewBusy) return;
    const key = ++reviewRequest.current;
    setReviewBusy(true); setNotice(""); setReviewSet(null);
    try {
      const response = await fetch("/api/sectionals?previewSet=" + encodeURIComponent(id), { cache: "no-store" });
      if (!response.ok) throw new Error("Private batch not available");
      const data = await response.json() as ReviewSet;
      if (key !== reviewRequest.current) return;
      if (!Array.isArray(data.questions) || data.questions.length !== 25) throw new Error("Question count mismatch");
      setReviewSet(data); setReviewPosition(1);
    } catch { if (key === reviewRequest.current) setNotice("Could not open this batch. Try again."); }
    finally { if (key === reviewRequest.current) setReviewBusy(false); }
  }
  async function start() {
    if (!stock || !confirmed || requestInFlight.current) return;
    if (learnerPreview && !canStart) { setPreviewConfirmed(true); return; }
    if (!canStart) return;
    const key = "dp-sectional-start:" + JSON.stringify([stock.exam, stock.subject, stock.topic, stock.kind, choice]);
    requestInFlight.current = true; setRequestBusy(true); setNotice(""); setRecharge(false);
    try {
      const requestId = sessionStorage.getItem(key) ?? crypto.randomUUID();
      sessionStorage.setItem(key, requestId);
      const response = await fetch("/api/sectionals", { method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({requestId, exam:stock.exam,subject:stock.subject,topic:stock.topic,kind:stock.kind,count:choice,price:adminFree ? 0 : price,confirmSpend:true}) });
      const data = await response.json() as {status?:string;attemptId?:string;charged?:number};
      if (response.ok && typeof data.attemptId === "string") {
        if (response.status === 201 && data.status === "started") {
          recordSectionalStage("start", { exam: stock.exam, count: choice, attemptId: data.attemptId, charged: data.charged });
          if (selectedIntent) recordSectionalRecommendationStarted(selectedIntent, data.charged);
        }
        sessionStorage.removeItem(key);
        router.push("/mock-tests/sectional/" + encodeURIComponent(data.attemptId));
        return;
      }
      if (data.status === "price_changed") {
        setNotice("Your test price has changed. Refresh to review the latest price. No coins were spent.");
        return;
      }
      if (data.status === "insufficient") { setRecharge(true); setNotice("Your wallet doesn’t have enough coins for this size."); }
      else if (data.status === "exhausted") setNotice("There are no unused questions for this size. Refresh to see the latest availability.");
      else setNotice("Could not confirm the start. Retry here so the same request is used.");
    } catch { setNotice("Could not confirm the start. Retry here so the same request is used."); }
    finally { requestInFlight.current=false; setRequestBusy(false); }
  }
  const status = guest ? "Sign in to see which sets you can start." :
    !category ? "Choose a practice area to see available sizes." :
    inventory === null ? "Checking available sets…" :
    inventory === "offline" ? "Couldn’t load the practice catalogue. Refresh to try again." :
    !stock ? "No tests are available for this selection yet." :
    layoutOnly ? "Protected preview. No coins are charged." :
    stock.available === 0 ? "You’ve attempted all available sets in this practice area." :
    "";

  return <>
    <header className="relative isolate overflow-hidden rounded-3xl bg-ink px-5 py-6 text-white shadow-lg shadow-slate-900/10 sm:px-8 sm:py-8">
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brass-soft">Targeted practice</div>
      <h1 className="mt-2 max-w-xl text-[1.8rem] font-black leading-tight tracking-tight sm:text-4xl">{inDiagnostic ? "CDS 25-Question Diagnostic" : "Turn a weak topic into marks"}</h1>
      <p className="dp-description mt-3 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">{inDiagnostic ? "Start with a timed CDS General Knowledge set on mixed Geography topics. After you submit, see where you lost marks and what to revise next." : "Practise a whole subject or focus on one topic. Use the timed set to see what’s slowing you down and decide what to revise next."}</p>
      {inDiagnostic && !learnerPreview && <p className="mt-3 text-sm font-semibold text-brass-soft">25 questions · 10 coins. Eligible learners can use their welcome coins.</p>}

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-200">
        <span className="inline-flex items-center gap-2"><Clock3 aria-hidden className="size-4 text-brass-soft" /> Timed practice</span>
        <span className="inline-flex items-center gap-2"><ListChecks aria-hidden className="size-4 text-brass-soft" /> Fixed question sets</span>
        <span className="inline-flex items-center gap-2"><Target aria-hidden className="size-4 text-brass-soft" /> Post-test analysis</span>
      </div>
    </header>
    <section aria-labelledby="sectional-select-title" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm [box-shadow:0_12px_36px_-26px_#101b2b]">
      <div className="flex items-start gap-4 border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white px-5 py-6 sm:px-8">
        <span className="rounded-2xl bg-ink p-3 text-brass-soft"><Layers3 aria-hidden className="size-5" /></span>
        <div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">01 / Practice area</p>
          <h2 id="sectional-select-title" className="mt-1 text-xl font-black tracking-tight text-ink sm:text-2xl">Choose what to practise</h2></div>
      </div>
      <div className="p-5 sm:p-8">
        <fieldset disabled={requestBusy} className="min-w-0">
          <legend className="mb-2 flex items-center gap-2 text-sm font-extrabold text-ink"><StepNumber value="1" /> Choose your exam</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {exams.map((name) => <button key={name} type="button" aria-pressed={exam===name}
              onClick={() => { if (exam === name) return; clearPurchase(); setExam(name); setPaperIndex(0); setCategory(""); setTopic(""); }}
              className={`flex min-h-12 items-center justify-between gap-1 rounded-xl border px-2.5 text-left text-sm font-extrabold outline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-700 sm:px-3 ${exam===name ? "border-ink bg-ink text-white shadow-sm" : "border-slate-200 bg-slate-50 text-ink hover:border-slate-400"}`}>
              {name}{exam===name && <Check aria-hidden className="size-4 shrink-0 text-brass-soft" />}
            </button>)}
          </div>
          <div className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/75 p-3 sm:grid-cols-2 sm:p-4">
            <div className="sm:col-span-2"><p className="flex items-center gap-2 text-sm font-extrabold text-ink"><StepNumber value="2" /> Set your practice area</p></div>
            {papers.length > 1 ? <Choice label="Paper" value={String(paperIndex)} onChange={(v) => { if (String(paperIndex)===v) return; clearPurchase(); setPaperIndex(Number(v)); setCategory(""); setTopic(""); }}>
              {papers.map(({ label }, i) => <option value={i} key={label}>{label}</option>)}
            </Choice> : <div className="min-w-0 text-sm"><p className="mb-1.5 text-xs font-bold uppercase tracking-[0.13em] text-slate-600">Paper</p><p className="flex min-h-12 items-center rounded-xl border border-slate-200 bg-white px-3 font-bold text-ink">{paper.label}</p></div>}
            <Choice label={areaLabel} value={category} onChange={(v) => { clearPurchase(); setCategory(v); setTopic(""); }}>
              <option value="" disabled>{mathPaper ? "Select a Maths topic" : "Select a subject"}</option>
              {rankedPools.map(({ category: name }) => <option key={name}>{name}</option>)}
            </Choice>
            {pool?.topics && <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:col-span-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-slate-600">Practice focus</p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Practice focus">
                {focusChoices.map(({value,label})=>
                  <button key={label} aria-pressed={topic===value} type="button" onClick={()=>{if(topic!==value){clearPurchase();setTopic(value);}}}
                    className={`min-h-11 max-w-full rounded-xl border px-3 py-1.5 text-left text-xs font-bold [overflow-wrap:anywhere] ${topic===value ? "border-blue-700 bg-blue-50 text-blue-950" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>{label}</button>)}
              </div>
            </div>}
          </div>
        </fieldset>
        {selectableArea && <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-ink px-3 py-2.5 text-xs font-bold text-white" aria-live="polite">
          <Target aria-hidden className="size-4 shrink-0 text-brass-soft" /> {exam} <span aria-hidden>›</span> {selectableArea}
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-brass-soft">{modeLabel}</span>
        </p>}

      </div>
    </section>
    <section aria-labelledby="sectional-coins-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <h2 id="sectional-coins-title" className="flex items-center gap-2 text-xl font-black tracking-tight text-ink"><Coins aria-hidden className="size-5" /> Coins and question counts</h2>
        {!layoutOnly && !((stock && stock.available > 0) || (guest && pool)) && <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          {sizes.map(({ questions, coins }) => <li key={questions} className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-semibold text-ink">
            {questions} questions · {adminFree ? "Free for admins" : `${coins} coins`}
          </li>)}
        </ul>}
        {!layoutOnly && ((stock && stock.available > 0) || (guest && pool)) && <fieldset disabled={requestBusy} className="mt-3 min-w-0">
          <legend className="flex items-center gap-2 px-0 text-base font-black tracking-tight text-ink"><StepNumber value="3" /> Start with</legend>
          <p className="dp-description mb-4 mt-1 text-sm text-slate-600">Choose the number of questions for this test.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {sizes.map(({ questions, coins, title, description }) => {
              const available = !!guest || (stock?.available ?? 0) >= questions / 25;
              const selected = choice===questions;
              return <button key={questions} type="button" disabled={!available || (!canStart && !learnerPreview && !guest)} aria-pressed={selected}
                onClick={()=>{clearPurchase(choice === questions);setChoice(questions);}}
                className={`relative min-w-0 rounded-2xl border p-4 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-700 motion-safe:transition-colors sm:p-5 ${selected ? "border-ink bg-ink text-white shadow-md" : available ? "border-slate-200 bg-slate-50 text-ink hover:border-slate-500" : "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-600"}`}>
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-lg font-black tracking-tight">{questions} questions</span>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${selected ? "bg-brass-soft text-ink" : "bg-amber-100 text-amber-950"}`}><Coins aria-hidden className="size-3.5" />{adminFree ? "Free" : coins + " coins"}</span>
                </span>
                <span className={`mt-3 block text-sm font-bold ${selected ? "text-brass-soft" : ""}`}>{title}</span>
                <span className={`mt-1 block text-xs leading-relaxed ${selected ? "text-slate-200" : "text-slate-600"}`}>{available ? description : "Needs 50 unused questions."}</span>
              </button>;
            })}
          </div>
        </fieldset>}
        {layoutOnly && batchIds.length > 0 && canReview && <div className="flex flex-wrap items-end gap-3">
          <Choice label="Batch to review" value={reviewId || batchIds[0]} onChange={(id) => { setReviewId(id); setReviewSet(null); setNotice(""); setReviewBusy(false); reviewRequest.current++; }}>
            {batchIds.map((id, index) => <option value={id} key={id}>Batch {index + 1}</option>)}
          </Choice>
          <button type="button" disabled={reviewBusy} onClick={() => void openReview()}
            className="min-h-12 rounded-xl bg-ink px-5 text-sm font-bold text-white disabled:opacity-50">{reviewBusy ? "Opening batch…" : "Preview questions"}</button>
        </div>}
        {layoutOnly && batchIds.length > 0 && !canReview && <p className="text-sm text-slate-600">Sign in with the approved review account to open the questions.</p>}
        {savedSelectionUnavailable && <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950" role="status">Your saved selection no longer has enough unused questions for that size. Choose another size or practice area.</p>}
        {guest && selectedIntent && selectedHref && <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-ink">
          <p>Sign in to check availability. We’ll keep this exam, topic and size selected. No test starts until you confirm.</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm font-bold text-white" href={authUrl("/auth/login", selectedHref)}>Sign in and continue</Link>
            {welcomeAvailable && <Link className="inline-flex min-h-11 items-center font-bold text-blue-700 underline" href={welcomeIntentHref(selectedIntent)}>Sign in to claim welcome coins</Link>}
          </div>
        </div>}
        {(canStart || learnerPreview) && confirmed && choice !== null && inventoryData && <div className={`mt-4 rounded-xl border px-4 py-3 text-sm ${needsCoins ? "border-amber-300 bg-amber-50 text-amber-950" : "border-slate-200 bg-slate-50 text-slate-800"}`}>
          <p className="font-bold">{learnerPreview ? <>Preview is free. Live price: {price} coins for {choice} questions.</> : adminFree ? "Free for admins. No coins will be spent." : <>This {choice}-question test uses {price} coins. Your balance: {inventoryData.balance} coins.</>}</p>
          <p className="mt-0.5 text-xs text-slate-600">{needsCoins ? `You need ${price - inventoryData.balance} more coins to start. ` : ""}Retaking the same set later is free. Find analysis for completed tests in Previous attempts.</p>
          {needsCoins && <Link href={walletHref} className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-blue-700">{inDiagnostic ? "Open wallet for welcome coins or recharge" : "Add coins"}</Link>}
        </div>}
        {(canStart || learnerPreview) && confirmed && !needsCoins && <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" disabled={requestBusy} onClick={()=>void start()} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-extrabold text-white outline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-50 sm:w-auto">{requestBusy ? "Opening test…" : learnerPreview && canStart ? "Start preview test" : adminFree ? "Start free test" : "Start for "+price+" coins"}<ArrowRight aria-hidden className="size-4 text-brass-soft" /></button>
          {learnerPreview && <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600"><ShieldCheck aria-hidden className="size-4" />Preview only. No coins will be spent.</span>}
        </div>}
        {learnerPreview && previewConfirmed && <p role="status" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">In the live app, your {choice}-question timed test would open here. No test was started and no coins were spent.</p>}
        {notice && <p role="alert" className="mt-3 text-sm text-slate-800">{notice}</p>}
        {recharge && <Link href={walletHref} className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-blue-700 underline">Add coins to your wallet</Link>}
        {status && <p className="mt-3 text-sm text-slate-600" role="status">{status}</p>}
        {welcomeOffer && <div className="mt-4">{welcomeOffer}</div>}
    </section>
    {attempts.length > 0 && <SectionalAttemptHistory attempts={attempts} />}
    {reviewSet && currentQuestion && <section aria-labelledby="founder-batch-title" className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 id="founder-batch-title" className="text-lg font-black">Private batch review</h2>
          <p className="mt-1 text-sm text-slate-600">Question {reviewPosition} of {reviewSet.questions.length} · No attempt or coin charge</p></div>
        <button type="button" onClick={() => setReviewSet(null)} className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-bold">Close review</button>
      </div>
      {currentQuestion.passage && <details key={currentQuestion.id} open className="mt-4 rounded-xl bg-slate-50 p-4"><summary className="cursor-pointer font-semibold">Read the passage</summary>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{currentQuestion.passage}</p></details>}
      <SectionalQuestionText text={currentQuestion.stem} className="mt-4" />
      {currentQuestion.visualAlt && (
        // eslint-disable-next-line @next/next/no-img-element -- private image uses review account cookies.
        <img alt={currentQuestion.visualAlt} src={`/api/sectionals?previewSet=${encodeURIComponent(reviewSet.setId)}&diagram=${reviewPosition}`}
          className="mt-3 h-auto max-h-80 max-w-full rounded-xl bg-white" />
      )}
      <ol className="mt-4 grid gap-2">
        {(["A","B","C","D"] as const).map(letter => <li key={letter} className="min-w-0 whitespace-pre-line rounded-xl border border-slate-200 p-3 text-sm [overflow-wrap:anywhere]"><strong>{letter}.</strong> <MathText text={currentQuestion.options[letter]} /></li>)}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={reviewPosition<=1} onClick={() => setReviewPosition(v=>v-1)} className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-bold disabled:opacity-40">Previous question</button>
        <button type="button" disabled={reviewPosition>=reviewSet.questions.length} onClick={() => setReviewPosition(v=>v+1)} className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-bold disabled:opacity-40">Next question</button>
      </div>
    </section>}
  </>;
}

function StepNumber({value}: {value:string}) {
  return <span aria-hidden className="inline-grid size-6 shrink-0 place-items-center rounded-lg bg-amber-100 font-mono text-xs font-extrabold text-amber-950">{value}</span>;
}

function Choice({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: React.ReactNode;
}) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-slate-800">
    <span className="text-xs font-bold uppercase tracking-[0.15em] text-slate-600">{label}</span>
    <span className="relative">
      <select aria-label={label} className="min-h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-base font-bold text-ink outline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-700" value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-600" />
    </span>
  </label>;
}
