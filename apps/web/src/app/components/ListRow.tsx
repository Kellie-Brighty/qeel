export function ListRow({ title, sub, value }: { title: string; sub: string; value: string }) {
  return (
    <div className="flex w-full items-center gap-3 py-3">
      <img src="/app-icons/token-placeholder.svg" alt="" className="size-9 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] font-semibold text-deep">{title}</p>
        <p className="text-[12px] text-mute">{sub}</p>
      </div>
      <p className="whitespace-nowrap text-[15px] font-semibold text-deep">{value}</p>
    </div>
  );
}
