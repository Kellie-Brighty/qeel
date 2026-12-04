import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { full?: boolean };

export function ButtonPrimary({ className = '', full, ...rest }: Props) {
  return (
    <button
      className={`flex h-[52px] cursor-pointer items-center justify-center rounded-full bg-buoy px-6 text-[15px] font-semibold text-deep ${full ? 'w-full' : 'w-full sm:w-[220px]'} ${className}`}
      {...rest}
    />
  );
}

export function ButtonSecondary({ className = '', full, ...rest }: Props) {
  return (
    <button
      className={`flex h-[52px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-deep px-6 text-[15px] font-semibold text-deep ${full ? 'w-full' : 'w-full sm:w-[220px]'} ${className}`}
      {...rest}
    />
  );
}
