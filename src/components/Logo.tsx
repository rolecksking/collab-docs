export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-indigo-600" />
      <path d="M10 8h8l5 5v11a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z" fill="white" />
      <path d="M18 8v5h5" fill="none" stroke="#c7d2fe" strokeWidth="1.5" />
      <path d="M11.5 17h9M11.5 20.5h9M11.5 14h4" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
