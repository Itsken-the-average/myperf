// MyPerf logo: navy hexagon with a gold cascade (APCR → OPCR → IPCR) and a maroon top node.
// Same drawing as public/logo.svg (the browser tab icon).
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden>
      <polygon points="100,6 181,53 181,147 100,194 19,147 19,53" fill="#1A1F6E" stroke="#1A1F6E" strokeWidth="10" strokeLinejoin="round" />
      <path d="M100 58 L66 110 M100 58 L134 110 M66 110 L46 150 M66 110 L86 150 M134 110 L114 150 M134 110 L154 150" fill="none" stroke="#FFC72C" strokeWidth="5" strokeLinecap="round" />
      <circle cx="66" cy="110" r="11" fill="#FFFFFF" />
      <circle cx="134" cy="110" r="11" fill="#FFFFFF" />
      <circle cx="46" cy="150" r="8" fill="#FFFFFF" />
      <circle cx="86" cy="150" r="8" fill="#FFFFFF" />
      <circle cx="114" cy="150" r="8" fill="#FFFFFF" />
      <circle cx="154" cy="150" r="8" fill="#FFFFFF" />
      <circle cx="100" cy="58" r="16" fill="#8A2338" stroke="#FFC72C" strokeWidth="5" />
    </svg>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="text-xl font-extrabold tracking-tight">
        <span className="text-slate-900">My</span><span className="text-brand-600">Perf</span>
      </span>
    </span>
  );
}
