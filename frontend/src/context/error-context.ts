import { createContext } from "react";
import type { AppErrorDescriptor, EmitErrorOptions } from "../lib/errors";

export interface ErrorContextValue {
  errors: AppErrorDescriptor[];
  showError: (error: unknown, options?: EmitErrorOptions) => AppErrorDescriptor;
  dismissError: (id: string) => void;
  clearErrors: () => void;
}

export const ErrorContext = createContext<ErrorContextValue | null>(null);
