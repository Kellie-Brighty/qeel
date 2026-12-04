// Figma "Toast" (4:1243 / 4:1267 / 4:1280): 360px, white, 1px line border,
// radius 16, shadow 0 8 12 rgba(13,41,43,.18), bottom-right of the screen.
export function Toast({ title, sub, dot }: { title: string; sub: string; dot: string }) {
  return (
    <div
      role="status"
      className="fixed bottom-8 right-8 flex w-[360px] items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 shadow-[0_8px_12px_rgba(13,41,43,0.18)]"
    >
      <span className="size-3 shrink-0 rounded-full" style={{ background: dot }} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] font-semibold text-deep">{title}</p>
        <p className="text-[12px] text-mute">{sub}</p>
      </div>
    </div>
  );
}
