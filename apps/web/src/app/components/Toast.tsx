// Figma "Toast" (Desktop: 4:1243, Mobile: 4:436): 360px max, white, 1px line border,
// radius 16, shadow 0 8 12 rgba(13,41,43,.18). Sits above the mobile tab bar on small viewports.
export function Toast({ title, sub, dot }: { title: string; sub: string; dot: string }) {
  return (
    <div
      role="status"
      className="fixed inset-x-6 bottom-24 z-30 mx-auto flex max-w-[360px] items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 shadow-[0_8px_12px_rgba(13,41,43,0.18)] lg:inset-x-auto lg:bottom-8 lg:right-8 lg:w-[360px]"
    >
      <span className="size-3 shrink-0 rounded-full" style={{ background: dot }} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] font-semibold text-deep">{title}</p>
        <p className="text-[12px] text-mute">{sub}</p>
      </div>
    </div>
  );
}
