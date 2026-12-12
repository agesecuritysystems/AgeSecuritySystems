import type { AppErrorDescriptor } from "../../lib/errors";
import ErrorPopupCard from "./ErrorPopupCard";

interface ErrorPopupStackProps {
  errors: AppErrorDescriptor[];
  durationMs: number;
  onDismiss: (id: string) => void;
}

export default function ErrorPopupStack({
  errors,
  durationMs,
  onDismiss,
}: ErrorPopupStackProps) {
  if (errors.length === 0) return null;

  return (
    <div
      aria-live="assertive"
      aria-label="Error notifications"
      className="pointer-events-none fixed left-4 right-4 top-4 z-[100] flex flex-col gap-3 sm:left-auto sm:right-5 sm:top-5 sm:w-[400px]"
    >
      {errors.map((err) => (
        <div key={err.id} className="pointer-events-auto">
          <ErrorPopupCard error={err} durationMs={durationMs} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}
