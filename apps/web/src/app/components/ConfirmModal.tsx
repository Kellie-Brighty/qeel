import { ButtonPrimary, ButtonSecondary } from './Button.js';

export function ConfirmModal({
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep/40 px-6" onClick={onCancel}>
      <div
        className="flex w-full max-w-[400px] flex-col gap-4 rounded-[22px] bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-heading text-[22px] font-bold text-deep">{title}</p>
        <p className="text-[15px] text-mute">{body}</p>
        <ButtonPrimary full onClick={onConfirm}>
          {confirmLabel}
        </ButtonPrimary>
        <ButtonSecondary full onClick={onCancel}>
          Cancel
        </ButtonSecondary>
      </div>
    </div>
  );
}
