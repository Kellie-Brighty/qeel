// Figma "Status/PQ" (1:48)
export function StatusPq({ full }: { full?: boolean }) {
  return (
    <div className={`flex items-center gap-2 rounded-full bg-chip px-3 py-2.5 ${full ? 'w-full' : 'self-start'}`}>
      <img src="/app-icons/pq-badge.svg" alt="" className="size-4" />
      <span className="text-[12px] text-kelp">Post-quantum signing on</span>
    </div>
  );
}
