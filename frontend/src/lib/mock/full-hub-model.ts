import { mockLanguageBadge } from "@/lib/mock/mock-languages";
import { mockCatalogueHref, type MockPaperId } from "@/lib/mock/papers";

import { cdsMockPublicNumber, cdsMockTitle, compareMockPresentation } from "@/lib/mock/cds-mock-order";

export const FULL_EXAMS = ["CDS", "CAPF", "AFCAT", "NDA"] as const;
export type FullExam = (typeof FULL_EXAMS)[number];
export const fullExamLabel: Record<FullExam,string> = { CDS: "CDS", CAPF: "CAPF (AC)", AFCAT: "AFCAT", NDA: "NDA" };
const paperLabels = {"cds-gk":"General Knowledge","cds-english":"English","cds-maths":"Mathematics","capf-p1":"Paper I","nda-maths":"Mathematics","afcat-full":"AFCAT full paper","nda-gat":"General Ability Test (GAT)"};
export type FullPaper = keyof typeof paperLabels;
export type HubMock = {id:string;title:string;code?:string;questions:number;durationSeconds:number;maxMarks:number;coinPrice?:number;exam:FullExam;draftHref?:string;paper?:MockPaperId};
export type FullProgress = {resume:string|null;review:string|null;score:number|null;max:number|null;lastAt:string|null;attempted:boolean};
type Progress = ReadonlyMap<string,FullProgress>;
type Access = ReadonlyMap<string,string>;
type Purchases = ReadonlyMap<string,string>;
export const fullPaperOf = (m: HubMock): FullPaper => m.paper ?? "afcat-full";
export const startsAt = (m:HubMock) => m.paper ? mockCatalogueHref(m.paper,m.id) : `/afcat/lab?testId=${encodeURIComponent(m.id)}`;
const isoDate=(v:string|null|undefined)=>v ? Date.parse(v)||0 : 0;
const retained=(v?:string)=>v==="owned"||v==="grandfathered";

type FullGroup = {exam:FullExam;papers:{id:FullPaper;label:string}[]};
export function fullMockGroups(mocks: readonly HubMock[]):FullGroup[] {
  return FULL_EXAMS.flatMap<FullGroup>(exam => {
    const unique = new Set(mocks.filter(m=>m.exam===exam&&!m.draftHref).map(fullPaperOf));
    if(exam==="NDA") return [{exam,papers:[
      {id:"nda-gat" as const,label:paperLabels["nda-gat"]},{id:"nda-maths" as const,label:paperLabels["nda-maths"]},
    ]}];
    const papers = (Object.keys(paperLabels) as FullPaper[]).filter(k=>unique.has(k)).map(id=>({id,label:paperLabels[id]}));
    return papers.length ? [{exam,papers}] : [];
  });
}
export function fullMockOffer(mocks:readonly HubMock[], askedExam:unknown, askedPaper:unknown, progress:Progress, access:Access, purchasedAt:Purchases=new Map()) {
  const publishedCodes = new Set(mocks.filter((m) => !m.draftHref && m.code).map((m) => m.code!));
  const groups=fullMockGroups(mocks);
  const selected=groups.find(g=>g.exam===askedExam);
  const paper=selected?.papers.length===1 ? selected.papers[0].id : selected?.papers.find(p=>p.id===askedPaper)?.id;
  const selection=selected&&paper ? mocks.filter(m=>!m.draftHref&&m.exam===selected.exam&&fullPaperOf(m)===paper)
    .sort((a,b)=>compareMockPresentation(a,b,publishedCodes)) : [];
  const upNext=selection.find(m=>progress.get(m.id)?.resume) ?? selection.find(m=>!progress.get(m.id)?.attempted);
  const attempted=selection.filter(m=>progress.get(m.id)?.attempted).length;
  const next=upNext ? (()=>{const p=progress.get(upNext.id); return {id:upNext.id, languageBadge:mockLanguageBadge(upNext.code), href:p?.resume??startsAt(upNext),
    resume:!!p?.resume, order:cdsMockPublicNumber(upNext.code,publishedCodes) ?? attempted+(p?.attempted?0:1), questions:upNext.questions, durationSeconds:upNext.durationSeconds,
    maxMarks:upNext.maxMarks, coinPrice:!p?.resume&&!retained(access.get(upNext.id))&&access.get(upNext.id)!=="admin"?upNext.coinPrice:undefined};})() : null;
  const library=mocks.filter(m=>!m.draftHref&&(retained(access.get(m.id))||!!progress.get(m.id)?.review))
    .sort((a,b)=>{
      const ap=isoDate(purchasedAt.get(a.id)),bp=isoDate(purchasedAt.get(b.id));
      return bp-ap || isoDate(progress.get(b.id)?.lastAt)-isoDate(progress.get(a.id)?.lastAt);
    }).map(m=>{const p=progress.get(m.id);return {id:m.id,title:cdsMockTitle(m,publishedCodes),exam:fullExamLabel[m.exam],paper:paperLabels[fullPaperOf(m)],
      purchased:!!purchasedAt.get(m.id),start:p?.resume??startsAt(m),resume:!!p?.resume,review:p?.review??null,score:p?.score??null,max:p?.max??null};});
  const pattern=next?{questions:next.questions,durationSeconds:next.durationSeconds,maxMarks:next.maxMarks,examOnly:false}:
    paper==="nda-gat"?{questions:150,durationSeconds:9000,maxMarks:600,examOnly:true}:
    paper==="nda-maths"?{questions:120,durationSeconds:9000,maxMarks:300,examOnly:true}:null;
  return {groups,exam:selected?.exam??("" as const),paper:paper??("" as const),next,pattern,library};
}
export type FullHubData = ReturnType<typeof fullMockOffer>;
export function fullMockOrder(n:number) {
  if(n===1)return "first"; if(n===2)return "second"; if(n===3)return "third";
  const last=n%10; return `${n}${n%100>10&&n%100<14?"th":last===1?"st":last===2?"nd":last===3?"rd":"th"}`;
}
