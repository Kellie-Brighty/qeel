export function ListRow({
  title,
  sub,
  value,
  icon,
}: {
  title: string;
  sub: string;
  value: string;
  /** Path to an icon, e.g. '/app-icons/bnb.svg'. Omit for rows that aren't
   * about an asset (settings, guardians, tx metadata) — no placeholder. */
  icon?: string;
}) {
  return (
    <div className="flex w-full items-center gap-3 py-3">
      {icon ? <img src={icon} alt="" className="size-9 shrink-0 rounded-full" /> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] font-semibold text-deep">{title}</p>
        <p className="text-[12px] text-mute">{sub}</p>
      </div>
      <p className="whitespace-nowrap text-[15px] font-semibold text-deep">{value}</p>
    </div>
  );
}
