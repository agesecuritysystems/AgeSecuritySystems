import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import ErrorPopupStack from "../components/common/ErrorPopupStack";
import {
  emitError,
  subscribeToErrors,
  type AppErrorDescriptor,
  type EmitErrorOptions,
} from "../lib/errors";
import { ErrorContext, type ErrorContextValue } from "./error-context";

const MAX_VISIBLE_ERRORS = 4;
const AUTO_DISMISS_MS = 6500;
const DEDUPE_WINDOW_MS = 1500;

export function ErrorProvider({ children }: { children: ReactNode }) {
  const [errors, setErrors] = useState<AppErrorDescriptor[]>([]);

  const pushError = useCallback((descriptor: AppErrorDescriptor) => {
    setErrors((prev) => {
      const isDuplicate = prev.some(
        (existing) =>
          existing.code === descriptor.code &&
          existing.message === descriptor.message &&
          descriptor.timestamp - existing.timestamp < DEDUPE_WINDOW_MS,
      );
      if (isDuplicate) return prev;
      return [descriptor, ...prev].slice(0, MAX_VISIBLE_ERRORS);
    });
  }, []);

  useEffect(() => {
    return subscribeToErrors(pushError);
  }, [pushError]);

  const showError = useCallback(
    (error: unknown, options?: EmitErrorOptions): AppErrorDescriptor => {
      return emitError(error, options);
    },
    [],
  );

  const dismissError = useCallback((id: string) => {
    setErrors((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const value = useMemo<ErrorContextValue>(
    () => ({
      errors,
      showError,
      dismissError,
      clearErrors,
    }),
    [errors, showError, dismissError, clearErrors],
  );

  return (
    <ErrorContext.Provider value={value}>
      {children}
      <ErrorPopupStack
        errors={errors}
        durationMs={AUTO_DISMISS_MS}
        onDismiss={dismissError}
      />
    </ErrorContext.Provider>
  );
}
