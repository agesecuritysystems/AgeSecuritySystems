import { useContext } from "react";
import { ErrorContext, type ErrorContextValue } from "../context/error-context";

export function useError(): ErrorContextValue {
  const ctx = useContext(ErrorContext);
  if (!ctx) {
    throw new Error("useError must be used within an ErrorProvider");
  }
  return ctx;
}
