// Landing pages under /mock (e.g. /mock/cds-gk) are public and indexable; each sets its own robots.
// Attempt pages (/mock/*/[sessionId]) are private and set noindex themselves.
export default function MockLayout({ children }: { children: React.ReactNode }) {
  return children;
}
