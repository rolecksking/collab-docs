const COLORS: Record<string, string> = {
  alice: "bg-rose-500",
  bob: "bg-sky-500",
  carol: "bg-amber-500",
};
const FALLBACK = ["bg-emerald-500", "bg-violet-500", "bg-teal-500", "bg-orange-500"];

export function avatarColor(id: string) {
  return COLORS[id] ?? FALLBACK[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % FALLBACK.length];
}

export function Avatar({ id, name, size = "md" }: { id: string; name: string; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-6 w-6 text-[11px]" : "h-8 w-8 text-sm";
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white ${dims} ${avatarColor(id)}`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
